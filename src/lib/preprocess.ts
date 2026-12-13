import type { RotationDeg } from "@/types/ocr";

export async function fileToCanvas(
  file: File,
  maxDimension = 1800
): Promise<HTMLCanvasElement> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not read image file."));
      image.src = objectUrl;
    });

    const scale = Math.min(
      1,
      maxDimension / Math.max(img.naturalWidth, img.naturalHeight)
    );
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable.");
    }
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function rotateCanvas(
  source: HTMLCanvasElement,
  degrees: RotationDeg
): HTMLCanvasElement {
  if (degrees === 0) return source;
  const out = document.createElement("canvas");
  const swap = degrees === 90 || degrees === 270;
  out.width = swap ? source.height : source.width;
  out.height = swap ? source.width : source.height;

  const ctx = out.getContext("2d");
  if (!ctx) return source;

  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return out;
}

function estimateSmallSkewAngle(
  gray: Uint8Array,
  width: number,
  height: number
): number {
  // Downsample for fast projection profile deskew (-2.5 to +2.5 deg)
  const step = Math.max(2, Math.floor(Math.max(width, height) / 360));
  const sw = Math.floor(width / step);
  const sh = Math.floor(height / step);
  if (sw < 20 || sh < 20) return 0;

  let bestAngle = 0;
  let bestScore = -1;

  for (let deg = -2.5; deg <= 2.5; deg += 0.5) {
    const rad = (deg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const cx = sw / 2;
    const cy = sh / 2;
    const rowDark = new Float64Array(sh);

    for (let y = 0; y < sh; y += 1) {
      for (let x = 0; x < sw; x += 1) {
        const lum = gray[y * step * width + x * step];
        if (lum < 145) {
          const ny = Math.round((x - cx) * sinA + (y - cy) * cosA + cy);
          if (ny >= 0 && ny < sh) {
            rowDark[ny] += 1;
          }
        }
      }
    }

    let variance = 0;
    for (let r = 0; r < sh; r += 1) {
      variance += rowDark[r] * rowDark[r];
    }
    if (variance > bestScore) {
      bestScore = variance;
      bestAngle = deg;
    }
  }

  return bestAngle;
}

/**
 * Converts canvas to high-contrast grayscale and corrects minor page skew.
 */
export function preprocessForOcr(source: HTMLCanvasElement): HTMLCanvasElement {
  const work = document.createElement("canvas");
  work.width = source.width;
  work.height = source.height;
  const ctx = work.getContext("2d");
  if (!ctx) return source;

  ctx.drawImage(source, 0, 0);
  const imgData = ctx.getImageData(0, 0, work.width, work.height);
  const data = imgData.data;
  const totalPixels = work.width * work.height;
  const gray = new Uint8Array(totalPixels);
  const hist = new Uint32Array(256);

  for (let i = 0; i < totalPixels; i += 1) {
    const idx = i * 4;
    const lum = Math.round(
      0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]
    );
    gray[i] = lum;
    hist[lum] += 1;
  }

  // Contrast stretch using 2nd and 98th percentile luminance
  const lowTarget = totalPixels * 0.02;
  const highTarget = totalPixels * 0.98;
  let cum = 0;
  let low = 0;
  let high = 255;

  for (let v = 0; v < 256; v += 1) {
    cum += hist[v];
    if (cum >= lowTarget) {
      low = v;
      break;
    }
  }
  cum = 0;
  for (let v = 0; v < 256; v += 1) {
    cum += hist[v];
    if (cum >= highTarget) {
      high = v;
      break;
    }
  }

  const range = Math.max(16, high - low);
  for (let i = 0; i < totalPixels; i += 1) {
    const stretched = Math.max(
      0,
      Math.min(255, Math.round(((gray[i] - low) / range) * 255))
    );
    gray[i] = stretched;
    const idx = i * 4;
    data[idx] = stretched;
    data[idx + 1] = stretched;
    data[idx + 2] = stretched;
  }

  ctx.putImageData(imgData, 0, 0);

  const skewDeg = estimateSmallSkewAngle(gray, work.width, work.height);
  if (Math.abs(skewDeg) >= 0.5) {
    const deskewed = document.createElement("canvas");
    deskewed.width = work.width;
    deskewed.height = work.height;
    const dctx = deskewed.getContext("2d");
    if (dctx) {
      dctx.fillStyle = "#ffffff";
      dctx.fillRect(0, 0, deskewed.width, deskewed.height);
      dctx.translate(deskewed.width / 2, deskewed.height / 2);
      dctx.rotate((-skewDeg * Math.PI) / 180);
      dctx.drawImage(work, -work.width / 2, -work.height / 2);
      return deskewed;
    }
  }

  return work;
}

export function canvasToDisplayDataUrl(
  canvas: HTMLCanvasElement,
  maxWidth = 1000
): string {
  const scale = Math.min(1, maxWidth / canvas.width);
  const w = Math.max(1, Math.round(canvas.width * scale));
  const h = Math.max(1, Math.round(canvas.height * scale));
  const copy = document.createElement("canvas");
  copy.width = w;
  copy.height = h;
  const ctx = copy.getContext("2d");
  if (!ctx) return canvas.toDataURL("image/jpeg", 0.78);
  ctx.drawImage(canvas, 0, 0, w, h);
  return copy.toDataURL("image/jpeg", 0.78);
}
