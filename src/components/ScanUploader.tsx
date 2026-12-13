"use client";

import { useRef, useState } from "react";
import { OCR_LANGUAGES } from "@/config/keywords";
import { extractDocumentFields, scoreRotationOcr } from "@/lib/extractor";
import { createOcrEngine } from "@/lib/ocrEngine";
import { renderPdfToCanvases } from "@/lib/pdfToImages";
import {
  canvasToDisplayDataUrl,
  fileToCanvas,
  preprocessForOcr,
  rotateCanvas,
} from "@/lib/preprocess";
import { companyPrefStorage, learnedRulesStorage } from "@/lib/ocrStorage";
import type {
  OcrResult,
  RotationDeg,
  ScannedDocumentRecord,
} from "@/types/ocr";

interface ScanUploaderProps {
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onScanned: (records: ScannedDocumentRecord[]) => void;
}

const ROTATIONS: RotationDeg[] = [0, 90, 180, 270];

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `ocr-${crypto.randomUUID()}`;
  }
  return `ocr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ScanUploader({ inputRef, onScanned }: ScanUploaderProps) {
  const localUploadRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const effectiveUploadRef = inputRef ?? localUploadRef;

  const [language, setLanguage] = useState("eng");
  const [isScanning, setIsScanning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const processCanvases = async (canvases: HTMLCanvasElement[]) => {
    if (canvases.length === 0) return;
    setIsScanning(true);
    setProgressPct(0);
    setErrorMsg(null);

    const engine = createOcrEngine();
    const learnedRules = learnedRulesStorage.listRules();
    const created: ScannedDocumentRecord[] = [];
    const emptyPages: number[] = [];

    try {
      for (let pageIdx = 0; pageIdx < canvases.length; pageIdx += 1) {
        const baseCanvas = canvases[pageIdx];
        let bestOcr: OcrResult | null = null;
        let bestScore = -1;
        let bestRotation: RotationDeg = 0;
        let bestRotatedCanvas: HTMLCanvasElement = baseCanvas;

        for (let rIdx = 0; rIdx < ROTATIONS.length; rIdx += 1) {
          const deg = ROTATIONS[rIdx];
          setProgressLabel(
            `Page ${pageIdx + 1}/${canvases.length}: checking ${deg} deg orientation...`
          );

          const rotated = rotateCanvas(baseCanvas, deg);
          const prepped = preprocessForOcr(rotated);
          const ocrResult = await engine.recognize(prepped, {
            language,
            onProgress: (stepPct) => {
              const pageBase = (pageIdx / canvases.length) * 100;
              const rotSpan = 100 / canvases.length / ROTATIONS.length;
              const overall = Math.round(
                pageBase + rIdx * rotSpan + (stepPct / 100) * rotSpan
              );
              setProgressPct(Math.min(99, overall));
            },
          });

          const score = scoreRotationOcr(ocrResult);
          if (score > bestScore || bestOcr === null) {
            bestScore = score;
            bestOcr = ocrResult;
            bestRotation = deg;
            bestRotatedCanvas = rotated;
          }
        }

        if (!bestOcr || bestOcr.text.trim().length < 5) {
          emptyPages.push(pageIdx + 1);
          continue;
        }

        const initialExtract = extractDocumentFields(bestOcr, learnedRules);
        const rememberedPref = companyPrefStorage.getPreferredTotalKey(
          initialExtract.company.value
        );
        const extracted = rememberedPref
          ? extractDocumentFields(bestOcr, learnedRules, rememberedPref)
          : initialExtract;

        const record: ScannedDocumentRecord = {
          id: makeId(),
          createdAt: new Date().toISOString(),
          imageDataUrl: canvasToDisplayDataUrl(bestRotatedCanvas),
          imageWidth: bestRotatedCanvas.width,
          imageHeight: bestRotatedCanvas.height,
          rotationDeg: bestRotation,
          rawOcrText: bestOcr.text,
          ...extracted,
        };

        created.push(record);
      }

      setProgressPct(100);

      if (created.length > 0) {
        onScanned(created);
      }

      if (emptyPages.length > 0 && created.length === 0) {
        setErrorMsg(
          "OCR found no readable text. Take a sharper photo with the page flat, bright even lighting, and no shadow or glare."
        );
      } else if (emptyPages.length > 0) {
        setErrorMsg(
          `Skipped page(s) ${emptyPages.join(", ")} because no readable text was found. Use a flat page, good light, and no shadow.`
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Try a flat page, good light, and no shadow.`
          : "Could not scan the file. Try a clear photo with good light and no shadow."
      );
    } finally {
      if (engine.dispose) {
        await engine.dispose();
      }
      setIsScanning(false);
      setProgressLabel("");
    }
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    try {
      const allCanvases: HTMLCanvasElement[] = [];
      for (const file of Array.from(fileList)) {
        if (
          file.type === "application/pdf" ||
          file.name.toLowerCase().endsWith(".pdf")
        ) {
          const pdfPages = await renderPdfToCanvases(file);
          allCanvases.push(...pdfPages);
        } else {
          const imgCanvas = await fileToCanvas(file);
          allCanvases.push(imgCanvas);
        }
      }
      await processCanvases(allCanvases);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to load selected files. Use JPG, PNG, or PDF."
      );
    }
  };

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        if (!isScanning) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (!isScanning && e.dataTransfer.files.length > 0) {
          void handleFiles(e.dataTransfer.files);
        }
      }}
      className={`border rounded-md bg-white p-5 sm:p-6 space-y-5 transition-colors ${
        isDragging ? "border-[#2d7a5e] bg-[#2d7a5e]/[0.03]" : "border-slate-200"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900">
            Scan or Drop Challan, Delivery Note, or Gate Pass
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Drop JPG, PNG, or multi-page PDF files here, or use your device camera. Sideways scans rotate automatically.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="ocr-lang"
            className="text-xs font-medium text-slate-600"
          >
            Language
          </label>
          <select
            id="ocr-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isScanning}
            className="min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          >
            {OCR_LANGUAGES.map((opt) => (
              <option key={opt.code} value={opt.code} disabled={!opt.enabled}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          disabled={isScanning}
          onClick={() => cameraRef.current?.click()}
          className="min-h-[52px] px-5 py-3 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] disabled:opacity-50 rounded-md transition-colors"
        >
          Take photo with camera
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => effectiveUploadRef.current?.click()}
          className="min-h-[52px] px-5 py-3 text-sm font-semibold text-[#2c3a40] bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] disabled:opacity-50 rounded-md transition-colors"
        >
          Upload images or PDF
        </button>

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <input
          ref={effectiveUploadRef}
          type="file"
          accept="image/*,.pdf,application/pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {isScanning && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>{progressLabel || "Running OCR..."}</span>
            <span className="font-medium tabular-nums">{progressPct}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 border border-slate-200 rounded-md overflow-hidden">
            <div
              className="h-full bg-[#2d7a5e] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5">
          {errorMsg}
        </p>
      )}
    </section>
  );
}
