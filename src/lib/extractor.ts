import { KEYWORD_CONFIG } from "../config/keywords.ts";
import type {
  BaleRow,
  BBox,
  ColumnCrossCheck,
  CrossCheckStatus,
  ExtractedField,
  LearnedCompanyRule,
  OcrLine,
  OcrResult,
  OcrWord,
  TotalChoice,
  TotalsMap,
} from "../types/ocr.ts";

const GSTIN_REGEX = /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/i;
const VEHICLE_REGEX = /\b[A-Z]{2}\s*\d{1,2}\s*[A-Z]{1,3}\s*\d{4}\b/i;
const DATE_REGEX = /\b(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})\b/;
const CHALLAN_PATTERN_REGEX = /\b([A-Z]{1,3}-\d{2,6})\b/;

export function normalizeLabelText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[:.\-_/\\,;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanOcrNumberString(raw: string): string {
  return raw
    .replace(/[Oo]/g, "0")
    .replace(/[lI]/g, "1")
    .replace(/S/g, "5")
    .replace(/B/g, "8")
    .replace(/[^0-9.]/g, "");
}

export function parseCleanNumber(raw: string): number | null {
  const cleaned = cleanOcrNumberString(raw);
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function fuzzyIncludesPhrase(lineNorm: string, labelNorm: string): boolean {
  if (!labelNorm) return false;
  if (lineNorm === labelNorm || lineNorm.includes(labelNorm)) return true;

  const lineWords = lineNorm.split(" ");
  const labelWords = labelNorm.split(" ");
  if (labelWords.length > lineWords.length) return false;

  for (let i = 0; i <= lineWords.length - labelWords.length; i += 1) {
    let allMatch = true;
    for (let j = 0; j < labelWords.length; j += 1) {
      const lw = lineWords[i + j];
      const kw = labelWords[j];
      const maxDist = kw.length >= 5 ? 1 : 0;
      if (levenshtein(lw, kw) > maxDist) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) return true;
  }
  return false;
}

function unionBBox(words: OcrWord[]): BBox | undefined {
  if (words.length === 0) return undefined;
  return {
    x0: Math.min(...words.map((w) => w.bbox.x0)),
    y0: Math.min(...words.map((w) => w.bbox.y0)),
    x1: Math.max(...words.map((w) => w.bbox.x1)),
    y1: Math.max(...words.map((w) => w.bbox.y1)),
  };
}

function wordMatchesToken(wordNorm: string, token: string): boolean {
  if (!wordNorm || !token) return false;
  if (wordNorm === token || wordNorm.startsWith(token)) return true;
  return token.length >= 4 && levenshtein(wordNorm, token) <= 1;
}

function findLabelEndX(line: OcrLine, labelVariants: string[]): {
  matchedLabel: string;
  labelEndX: number;
} | null {
  const lineNorm = normalizeLabelText(line.text);
  for (const variant of labelVariants) {
    const varNorm = normalizeLabelText(variant);
    if (!varNorm) continue;
    if (!fuzzyIncludesPhrase(lineNorm, varNorm)) continue;

    // Locate the contiguous sequence of words matching the full label phrase
    const tokens = varNorm.split(" ");
    let matchedEndX = -1;

    // Flatten sub-tokens per OCR word (e.g. "G.P." -> ["g", "p"])
    const wordTokenRanges: { wordIdx: number; subTokens: string[] }[] =
      line.words.map((w, idx) => ({
        wordIdx: idx,
        subTokens: normalizeLabelText(w.text).split(" ").filter(Boolean),
      }));

    const flatTokens: { token: string; wordIdx: number }[] = [];
    for (const wt of wordTokenRanges) {
      for (const st of wt.subTokens) {
        flatTokens.push({ token: st, wordIdx: wt.wordIdx });
      }
    }

    for (let i = 0; i <= flatTokens.length - tokens.length; i += 1) {
      let ok = true;
      for (let j = 0; j < tokens.length; j += 1) {
        if (!wordMatchesToken(flatTokens[i + j].token, tokens[j])) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const endWordIdx = flatTokens[i + tokens.length - 1].wordIdx;
        matchedEndX = line.words[endWordIdx].bbox.x1;
        break;
      }
    }

    if (matchedEndX < 0 && line.words.length > 0) {
      matchedEndX = line.bbox.x0 + (line.bbox.x1 - line.bbox.x0) * 0.35;
    }

    return { matchedLabel: variant, labelEndX: matchedEndX };
  }
  return null;
}

function readValueAfterLabel(
  lines: OcrLine[],
  lineIndex: number,
  labelVariants: string[],
  stopLabels: string[]
): ExtractedField | null {
  const line = lines[lineIndex];
  const match = findLabelEndX(line, labelVariants);
  if (!match) return null;

  // Words on the same line strictly to the right of the label
  const sameLineWords = line.words.filter(
    (w) =>
      w.bbox.x0 >= match.labelEndX - 4 &&
      !/^[:\-_.]+$/.test(w.text.trim())
  );

  // Trim if another known label begins or a wide horizontal column gap appears
  const cleanedWords: OcrWord[] = [];
  for (const w of sameLineWords) {
    if (cleanedWords.length > 0) {
      const prev = cleanedWords[cleanedWords.length - 1];
      const gap = w.bbox.x0 - prev.bbox.x1;
      if (gap > 65) {
        break;
      }
      const wNorm = normalizeLabelText(w.text);
      if (stopLabels.some((s) => normalizeLabelText(s) === wNorm)) {
        break;
      }
    }
    cleanedWords.push(w);
  }

  const sameLineText = cleanedWords
    .map((w) => w.text)
    .join(" ")
    .replace(/^[:\-\s]+/, "")
    .trim();

  if (sameLineText.length > 0) {
    return {
      value: sameLineText,
      confidence: "high",
      bbox: unionBBox(cleanedWords),
      matchedLabel: match.matchedLabel,
    };
  }

  // Try directly below on next line near the label's horizontal region
  if (lineIndex + 1 < lines.length) {
    const nextLine = lines[lineIndex + 1];
    const belowWords = nextLine.words.filter(
      (w) => w.bbox.x1 >= line.bbox.x0 - 20
    );
    const belowText = belowWords
      .map((w) => w.text)
      .join(" ")
      .replace(/^[:\-\s]+/, "")
      .trim();
    if (belowText.length > 0) {
      return {
        value: belowText,
        confidence: "medium",
        bbox: unionBBox(belowWords),
        matchedLabel: match.matchedLabel,
      };
    }
  }

  return null;
}

type TableColKey = keyof typeof KEYWORD_CONFIG.tableHeaders;

interface MappedColumn {
  key: TableColKey;
  xCenter: number;
  x0: number;
  x1: number;
}

function detectTableHeader(lines: OcrLine[]): {
  lineIndex: number;
  columns: MappedColumn[];
} | null {
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const mapped: MappedColumn[] = [];
    const usedKeys = new Set<TableColKey>();

    for (let wi = 0; wi < line.words.length; wi += 1) {
      const w = line.words[wi];
      const singleNorm = normalizeLabelText(w.text);
      const twoNorm =
        wi + 1 < line.words.length
          ? normalizeLabelText(`${w.text} ${line.words[wi + 1].text}`)
          : "";

      for (const [rawKey, variants] of Object.entries(
        KEYWORD_CONFIG.tableHeaders
      )) {
        const key = rawKey as TableColKey;
        if (usedKeys.has(key)) continue;

        const twoMatch = variants.some(
          (v) => normalizeLabelText(v) === twoNorm && twoNorm.includes(" ")
        );
        if (twoMatch && wi + 1 < line.words.length) {
          const nextW = line.words[wi + 1];
          mapped.push({
            key,
            xCenter: (w.bbox.x0 + nextW.bbox.x1) / 2,
            x0: w.bbox.x0,
            x1: nextW.bbox.x1,
          });
          usedKeys.add(key);
          wi += 1;
          break;
        }

        const oneMatch = variants.some((v) => {
          const vNorm = normalizeLabelText(v);
          return (
            vNorm === singleNorm ||
            (vNorm.length >= 4 && levenshtein(vNorm, singleNorm) <= 1)
          );
        });
        if (oneMatch) {
          mapped.push({
            key,
            xCenter: (w.bbox.x0 + w.bbox.x1) / 2,
            x0: w.bbox.x0,
            x1: w.bbox.x1,
          });
          usedKeys.add(key);
          break;
        }
      }
    }

    if (mapped.length >= 3) {
      mapped.sort((a, b) => a.xCenter - b.xCenter);
      return { lineIndex: i, columns: mapped };
    }
  }
  return null;
}

function assignWordToColumn(
  word: OcrWord,
  columns: MappedColumn[]
): TableColKey | null {
  const center = (word.bbox.x0 + word.bbox.x1) / 2;
  let bestKey: TableColKey | null = null;
  let bestDist = Infinity;
  for (const col of columns) {
    const dist = Math.abs(center - col.xCenter);
    if (dist < bestDist) {
      bestDist = dist;
      bestKey = col.key;
    }
  }
  return bestDist <= 140 ? bestKey : null;
}

function extractSenderCompany(
  lines: OcrLine[],
  headerStopIndex: number
): ExtractedField {
  const limit = Math.min(lines.length, Math.max(headerStopIndex, 6));
  const candidates = lines.slice(0, limit);

  const companyIndicator =
    /\b(textiles?|dyeing|mills?|fabrics?|fab|cotton|industries|enterprises|traders|exports|pvt|ltd|llp)\b/i;

  for (const line of candidates) {
    const t = line.text.trim();
    const norm = normalizeLabelText(t);
    if (!t || t.length < 4) continue;
    if (
      KEYWORD_CONFIG.documentTitlesToSkipAsSender.some((title) =>
        norm.includes(title)
      )
    ) {
      continue;
    }
    if (GSTIN_REGEX.test(t)) continue;
    if (companyIndicator.test(t)) {
      return {
        value: t,
        confidence: "high",
        bbox: line.bbox,
        matchedLabel: "header-company",
      };
    }
  }

  for (const line of candidates) {
    const t = line.text.trim();
    const norm = normalizeLabelText(t);
    if (!t || t.length < 4) continue;
    if (
      KEYWORD_CONFIG.documentTitlesToSkipAsSender.some((title) =>
        norm.includes(title)
      )
    ) {
      continue;
    }
    if (GSTIN_REGEX.test(t)) continue;
    if (/^[A-Za-z\s.&()-]{4,}$/.test(t)) {
      return {
        value: t,
        confidence: "medium",
        bbox: line.bbox,
        matchedLabel: "header-top-line",
      };
    }
  }

  return { value: "", confidence: "low" };
}

function isTotalLine(lineText: string): boolean {
  const norm = normalizeLabelText(lineText);
  return /\b(total|total bales|grand total)\b/.test(norm);
}

function extractTotalsFromLine(
  line: OcrLine,
  columns: MappedColumn[]
): TotalsMap {
  const totals: TotalsMap = {};
  const text = line.text;

  const baleMatch = /(?:total\s*bales?|total)\s*[:\-]*\s*(\d+)/i.exec(text);
  if (baleMatch) {
    const count = Number(baleMatch[1]);
    if (Number.isFinite(count) && count > 0) {
      totals.bales = count;
    }
  }

  for (const word of line.words) {
    const val = parseCleanNumber(word.text);
    if (val === null || val <= 0) continue;
    const colKey = assignWordToColumn(word, columns);
    if (colKey === "pcs") totals.pcs = (totals.pcs ?? 0) + val;
    if (colKey === "meters") totals.meters = (totals.meters ?? 0) + val;
    if (colKey === "kg") totals.kg = (totals.kg ?? 0) + val;
  }

  return totals;
}

function buildCrossCheck(
  rows: BaleRow[],
  printedTotals: TotalsMap
): CrossCheckStatus {
  const failureReasons: string[] = [];
  const rowCountActual = rows.length;
  const rowCountExpected = printedTotals.bales;
  const rowCountMatch =
    rowCountExpected !== undefined ? rowCountActual === rowCountExpected : null;

  if (rowCountMatch === false) {
    failureReasons.push(
      `Row count (${rowCountActual}) does not match printed bale total (${rowCountExpected}).`
    );
  }

  const columnChecks: ColumnCrossCheck[] = [];
  const checkCols: ("pcs" | "meters" | "kg")[] = ["pcs", "meters", "kg"];

  for (const col of checkCols) {
    const printed = printedTotals[col];
    if (printed === undefined || printed <= 0) continue;

    const computed =
      Math.round(
        rows.reduce((sum, r) => sum + (r[col] ?? 0), 0) * 100
      ) / 100;
    const match = Math.abs(computed - printed) <= 0.05;
    columnChecks.push({ column: col, printed, computed, match });

    if (!match) {
      failureReasons.push(
        `${col.toUpperCase()} sum (${computed}) does not match printed total (${printed}).`
      );
    }
  }

  const hasAnyCheck = rowCountMatch !== null || columnChecks.length > 0;
  const verified = hasAnyCheck && failureReasons.length === 0;

  return {
    rowCountExpected,
    rowCountActual,
    rowCountMatch,
    columnChecks,
    verified,
    failureReasons,
  };
}

export function pickPreferredTotal(
  printedTotals: TotalsMap,
  rows: BaleRow[],
  preferredKey?: TotalChoice
): { selectedKey: TotalChoice; displayValue: string } {
  const computedFallback: TotalsMap = {
    bales: rows.length > 0 ? rows.length : undefined,
    pcs:
      rows.reduce((s, r) => s + (r.pcs ?? 0), 0) > 0
        ? Math.round(rows.reduce((s, r) => s + (r.pcs ?? 0), 0) * 100) / 100
        : undefined,
    meters:
      rows.reduce((s, r) => s + (r.meters ?? 0), 0) > 0
        ? Math.round(rows.reduce((s, r) => s + (r.meters ?? 0), 0) * 100) / 100
        : undefined,
    kg:
      rows.reduce((s, r) => s + (r.kg ?? 0), 0) > 0
        ? Math.round(rows.reduce((s, r) => s + (r.kg ?? 0), 0) * 100) / 100
        : undefined,
  };

  const merged: TotalsMap = {
    bales: printedTotals.bales ?? computedFallback.bales,
    pcs: printedTotals.pcs ?? computedFallback.pcs,
    meters: printedTotals.meters ?? computedFallback.meters,
    kg: printedTotals.kg ?? computedFallback.kg,
  };

  const order: TotalChoice[] = preferredKey
    ? [
        preferredKey,
        ...(["bales", "pcs", "meters", "kg"] as TotalChoice[]).filter(
          (k) => k !== preferredKey
        ),
      ]
    : ["bales", "pcs", "meters", "kg"];

  for (const key of order) {
    const val = merged[key];
    if (val !== undefined && val > 0) {
      return { selectedKey: key, displayValue: String(val) };
    }
  }

  return { selectedKey: preferredKey ?? "bales", displayValue: "" };
}

export interface ExtractionOutput {
  company: ExtractedField;
  partyName: ExtractedField;
  challanNo: ExtractedField;
  gpNo: ExtractedField;
  date: ExtractedField;
  gstin: ExtractedField;
  vehicleNo: ExtractedField;
  transport: ExtractedField;
  baleNumbers: ExtractedField;
  printedTotals: TotalsMap;
  selectedTotalKey: TotalChoice;
  totalQuantity: ExtractedField;
  rows: BaleRow[];
  crossCheck: CrossCheckStatus;
  merchantNames: string[];
}

export function extractDocumentFields(
  ocr: OcrResult,
  learnedRules: LearnedCompanyRule[] = [],
  preferredTotalKey?: TotalChoice
): ExtractionOutput {
  const lines = ocr.lines;
  const tableMatch = detectTableHeader(lines);
  const headerLinesLimit = tableMatch ? tableMatch.lineIndex : lines.length;

  const company = extractSenderCompany(lines, headerLinesLimit);
  const companyNorm = company.value.toLowerCase();

  const customForField = (field: LearnedCompanyRule["field"]): string[] =>
    learnedRules
      .filter(
        (r) =>
          r.field === field &&
          (!r.companyPattern.trim() ||
            companyNorm.includes(r.companyPattern.trim().toLowerCase()))
      )
      .map((r) => r.labelText);

  const stopLabels = [
    "date",
    "dt",
    "delivery",
    "challan",
    "gp",
    "vehicle",
    "transport",
    "lorry",
  ];

  const partyVariants = [
    ...customForField("partyName"),
    ...KEYWORD_CONFIG.partyName,
  ];
  const challanVariants = [
    ...customForField("challanNo"),
    ...KEYWORD_CONFIG.challanNo,
  ];
  const gpVariants = [...customForField("gpNo"), ...KEYWORD_CONFIG.gpNo];
  const dateVariants = [...customForField("date"), ...KEYWORD_CONFIG.date];
  const transportVariants = [
    ...customForField("transport"),
    ...KEYWORD_CONFIG.transport,
  ];

  let partyName: ExtractedField = { value: "", confidence: "low" };
  let challanNo: ExtractedField = { value: "", confidence: "low" };
  let gpNo: ExtractedField = { value: "", confidence: "high" }; // optional
  let date: ExtractedField = { value: "", confidence: "low" };
  let transport: ExtractedField = { value: "", confidence: "low" };

  // Search lines before table header for metadata fields
  for (let i = 0; i < headerLinesLimit; i += 1) {
    if (!partyName.value) {
      const found = readValueAfterLabel(lines, i, partyVariants, stopLabels);
      if (found) partyName = found;
    }

    if (!challanNo.value) {
      const found = readValueAfterLabel(lines, i, challanVariants, stopLabels);
      if (found) {
        const token = found.value.split(/\s+/)[0] ?? found.value;
        if (/\d/.test(token)) {
          challanNo = { ...found, value: token };
        }
      }
    }

    if (!gpNo.value) {
      const found = readValueAfterLabel(lines, i, gpVariants, stopLabels);
      if (found) {
        gpNo = {
          ...found,
          value: cleanOcrNumberString(found.value) || found.value,
        };
      }
    }

    if (!date.value) {
      const found = readValueAfterLabel(lines, i, dateVariants, stopLabels);
      if (found) {
        const dateMatch = DATE_REGEX.exec(found.value);
        date = {
          ...found,
          value: dateMatch ? dateMatch[1] : found.value,
        };
      }
    }

    if (!transport.value) {
      const found = readValueAfterLabel(
        lines,
        i,
        transportVariants,
        stopLabels
      );
      if (found) transport = found;
    }
  }

  // Pattern fallbacks (GSTIN, Vehicle No, Date, Challan pattern)
  let gstin: ExtractedField = { value: "", confidence: "low" };
  let vehicleNo: ExtractedField = { value: "", confidence: "low" };

  for (const line of lines) {
    if (!gstin.value) {
      const m = GSTIN_REGEX.exec(line.text);
      if (m) {
        gstin = {
          value: m[0].toUpperCase(),
          confidence: "high",
          bbox: line.bbox,
          matchedLabel: "pattern-gstin",
        };
      }
    }
    if (!vehicleNo.value) {
      const m = VEHICLE_REGEX.exec(line.text);
      if (m) {
        vehicleNo = {
          value: m[0].replace(/\s+/g, "").toUpperCase(),
          confidence: "high",
          bbox: line.bbox,
          matchedLabel: "pattern-vehicle",
        };
      }
    }
    if (!date.value) {
      const m = DATE_REGEX.exec(line.text);
      if (m) {
        date = {
          value: m[1],
          confidence: "medium",
          bbox: line.bbox,
          matchedLabel: "pattern-date",
        };
      }
    }
    if (!challanNo.value) {
      const m = CHALLAN_PATTERN_REGEX.exec(line.text);
      if (m) {
        challanNo = {
          value: m[1],
          confidence: "low",
          bbox: line.bbox,
          matchedLabel: "pattern-challan",
        };
      }
    }
  }

  // Table rows + totals extraction
  const rows: BaleRow[] = [];
  let printedTotals: TotalsMap = {};

  if (tableMatch) {
    for (let i = tableMatch.lineIndex + 1; i < lines.length; i += 1) {
      const line = lines[i];
      if (!line.text.trim()) continue;

      if (isTotalLine(line.text)) {
        printedTotals = extractTotalsFromLine(line, tableMatch.columns);
        break;
      }

      const buckets: Partial<Record<TableColKey, string[]>> = {};
      for (const word of line.words) {
        const col = assignWordToColumn(word, tableMatch.columns);
        if (!col) continue;
        buckets[col] = [...(buckets[col] ?? []), word.text];
      }

      const srNum = buckets.srNo
        ? parseCleanNumber(buckets.srNo.join("")) ?? undefined
        : undefined;
      const baleNoRaw = buckets.baleNo?.join(" ") ?? "";
      const baleNoClean = cleanOcrNumberString(baleNoRaw) || baleNoRaw.trim();
      const pcs = buckets.pcs
        ? parseCleanNumber(buckets.pcs.join("")) ?? undefined
        : undefined;
      const meters = buckets.meters
        ? parseCleanNumber(buckets.meters.join("")) ?? undefined
        : undefined;
      const kg = buckets.kg
        ? parseCleanNumber(buckets.kg.join("")) ?? undefined
        : undefined;
      const lotNo = buckets.lotNo?.join(" ").trim() || undefined;
      const quality = buckets.quality?.join(" ").trim() || undefined;
      const merchant = buckets.merchant?.join(" ").trim() || undefined;

      if (
        !baleNoClean &&
        pcs === undefined &&
        meters === undefined &&
        kg === undefined
      ) {
        continue;
      }

      rows.push({
        srNo: srNum,
        baleNo: baleNoClean,
        pcs: pcs !== undefined && pcs > 0 ? pcs : undefined,
        meters: meters !== undefined && meters > 0 ? meters : undefined,
        kg: kg !== undefined && kg > 0 ? kg : undefined,
        lotNo,
        quality,
        merchant,
        bbox: line.bbox,
      });
    }
  }

  const merchantNames = Array.from(
    new Set(rows.map((r) => r.merchant).filter((m): m is string => Boolean(m)))
  );

  const baleList = rows.map((r) => r.baleNo).filter(Boolean);
  const baleNumbers: ExtractedField = {
    value: baleList.join(", "),
    confidence: baleList.length > 0 ? "high" : "low",
  };

  const crossCheck = buildCrossCheck(rows, printedTotals);
  const { selectedKey, displayValue } = pickPreferredTotal(
    printedTotals,
    rows,
    preferredTotalKey
  );

  const totalQuantity: ExtractedField = {
    value: displayValue,
    confidence: crossCheck.verified
      ? "high"
      : displayValue
        ? "medium"
        : "low",
  };

  return {
    company,
    partyName,
    challanNo,
    gpNo,
    date,
    gstin,
    vehicleNo,
    transport,
    baleNumbers,
    printedTotals,
    selectedTotalKey: selectedKey,
    totalQuantity,
    rows,
    crossCheck,
    merchantNames,
  };
}

export function scoreRotationOcr(ocr: OcrResult): number {
  const norm = normalizeLabelText(ocr.text);
  let score = 0;

  const allKeywords = [
    ...KEYWORD_CONFIG.partyName,
    ...KEYWORD_CONFIG.challanNo,
    ...KEYWORD_CONFIG.totalQuantity,
    ...KEYWORD_CONFIG.date,
    ...Object.values(KEYWORD_CONFIG.tableHeaders).flat(),
  ];

  for (const kw of allKeywords) {
    if (norm.includes(normalizeLabelText(kw))) {
      score += 2;
    }
  }

  if (GSTIN_REGEX.test(ocr.text)) score += 4;
  if (DATE_REGEX.test(ocr.text)) score += 3;
  if (VEHICLE_REGEX.test(ocr.text)) score += 3;

  return score;
}
