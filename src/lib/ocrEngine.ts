import type { OcrLine, OcrResult, OcrWord } from "@/types/ocr";

export interface OcrRecognizeOptions {
  language?: string;
  onProgress?: (percent: number) => void;
}

export interface OcrEngine {
  recognize(
    image: HTMLCanvasElement,
    options?: OcrRecognizeOptions
  ): Promise<OcrResult>;
  dispose?(): Promise<void>;
}

export class TesseractOcrEngine implements OcrEngine {
  private workerPromise: Promise<
    import("tesseract.js").Worker
  > | null = null;
  private activeLang = "eng";
  private progressCb: ((pct: number) => void) | undefined;

  private async getWorker(language: string) {
    if (this.workerPromise && this.activeLang === language) {
      return this.workerPromise;
    }

    if (this.workerPromise) {
      const old = await this.workerPromise;
      await old.terminate();
      this.workerPromise = null;
    }

    this.activeLang = language;
    const { createWorker } = await import("tesseract.js");
    this.workerPromise = createWorker(language, undefined, {
      logger: (msg) => {
        if (msg.status === "recognizing text" && this.progressCb) {
          this.progressCb(Math.round(msg.progress * 100));
        }
      },
    });
    return this.workerPromise;
  }

  async recognize(
    image: HTMLCanvasElement,
    options?: OcrRecognizeOptions
  ): Promise<OcrResult> {
    const lang = options?.language ?? "eng";
    this.progressCb = options?.onProgress;
    const worker = await this.getWorker(lang);

    const result = await worker.recognize(
      image,
      {},
      { text: true, blocks: true }
    );

    const lines: OcrLine[] = [];
    const allWords: OcrWord[] = [];

    for (const block of result.data.blocks ?? []) {
      for (const para of block.paragraphs ?? []) {
        for (const line of para.lines ?? []) {
          const lineWords: OcrWord[] = (line.words ?? []).map((w) => ({
            text: w.text,
            confidence: w.confidence,
            bbox: { ...w.bbox },
          }));
          allWords.push(...lineWords);
          lines.push({
            text: line.text.trim(),
            words: lineWords,
            bbox: { ...line.bbox },
          });
        }
      }
    }

    return {
      text: result.data.text,
      words: allWords,
      lines,
      width: image.width,
      height: image.height,
      language: lang,
    };
  }

  async dispose(): Promise<void> {
    if (this.workerPromise) {
      const worker = await this.workerPromise;
      await worker.terminate();
      this.workerPromise = null;
    }
  }
}

/**
 * Active OCR engine. Swap TesseractOcrEngine for a cloud OCR adapter
 * implementing OcrEngine without modifying extraction or UI code.
 */
export function createOcrEngine(): OcrEngine {
  return new TesseractOcrEngine();
}
