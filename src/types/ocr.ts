export interface BBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface OcrWord {
  text: string;
  confidence: number;
  bbox: BBox;
}

export interface OcrLine {
  text: string;
  words: OcrWord[];
  bbox: BBox;
}

export type RotationDeg = 0 | 90 | 180 | 270;

export interface OcrResult {
  text: string;
  words: OcrWord[];
  lines: OcrLine[];
  width: number;
  height: number;
  rotationDeg?: RotationDeg;
  language?: string;
}

export type ConfidenceLevel = "high" | "medium" | "low";

export interface ExtractedField<T = string> {
  value: T;
  confidence: ConfidenceLevel;
  bbox?: BBox;
  matchedLabel?: string;
}

export type TotalChoice = "bales" | "pcs" | "meters" | "kg";

export interface TotalsMap {
  bales?: number;
  pcs?: number;
  meters?: number;
  kg?: number;
}

export interface BaleRow {
  srNo?: number;
  baleNo: string;
  pcs?: number;
  meters?: number;
  kg?: number;
  lotNo?: string;
  quality?: string;
  merchant?: string;
  bbox?: BBox;
}

export interface ColumnCrossCheck {
  column: TotalChoice;
  printed: number;
  computed: number;
  match: boolean;
}

export interface CrossCheckStatus {
  rowCountExpected?: number;
  rowCountActual: number;
  rowCountMatch: boolean | null;
  columnChecks: ColumnCrossCheck[];
  verified: boolean;
  failureReasons: string[];
}

export interface ScannedDocumentRecord {
  id: string;
  createdAt: string;
  imageDataUrl: string;
  imageWidth: number;
  imageHeight: number;
  rotationDeg: RotationDeg;
  rawOcrText: string;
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

export type LearnableFieldKey =
  | "partyName"
  | "company"
  | "challanNo"
  | "gpNo"
  | "date"
  | "transport";

export interface LearnedCompanyRule {
  id: string;
  companyPattern: string;
  field: LearnableFieldKey;
  labelText: string;
  createdAt: string;
}

export interface CompanyPreference {
  companyKey: string;
  preferredTotalKey: TotalChoice;
}
