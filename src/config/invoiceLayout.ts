export type TextAlign = "left" | "center" | "right";

export interface FieldBoxLayout {
  x: number; // millimetres from left edge of A4
  y: number; // millimetres from top edge of A4
  width: number; // millimetres
  height?: number; // millimetres (used for calibration guide boxes)
  fontSizePt: number;
  align: TextAlign;
  bold?: boolean;
}

export interface TableColumnLayout {
  key: "srNo" | "date" | "description" | "gpNumber" | "qty" | "rate" | "amount";
  label: string;
  x: number; // millimetres
  width: number; // millimetres
  align: TextAlign;
}

export interface InvoiceLayoutConfig {
  page: {
    widthMm: number;
    heightMm: number;
    marginMm: number;
    maxRows: number;
  };
  copyMarks: {
    Original: FieldBoxLayout;
    Duplicate: FieldBoxLayout;
    Triplicate: FieldBoxLayout;
    markerText: string;
  };
  fields: {
    invoiceNo: FieldBoxLayout;
    invoiceDate: FieldBoxLayout;
    reverseCharges: FieldBoxLayout;
    partyName: FieldBoxLayout;
    partyAddress: FieldBoxLayout;
    subTotal: FieldBoxLayout;
    cgstPercent: FieldBoxLayout;
    cgstAmount: FieldBoxLayout;
    sgstPercent: FieldBoxLayout;
    sgstAmount: FieldBoxLayout;
    totalAmount: FieldBoxLayout;
    amountInWords: FieldBoxLayout;
  };
  table: {
    startY: number;
    rowHeight: number;
    fontSizePt: number;
    columns: TableColumnLayout[];
  };
}

/**
 * Single source of truth for A4 (210mm x 297mm) pre-printed GST Tax Invoice
 * coordinates. Adjust numbers here without touching any UI components.
 */
export const INVOICE_LAYOUT: InvoiceLayoutConfig = {
  page: {
    widthMm: 210,
    heightMm: 297,
    marginMm: 10,
    maxRows: 25,
  },
  copyMarks: {
    markerText: "✓",
    Original: { x: 156, y: 12, width: 8, height: 5, fontSizePt: 10.5, align: "center", bold: true },
    Duplicate: { x: 173, y: 12, width: 8, height: 5, fontSizePt: 10.5, align: "center", bold: true },
    Triplicate: { x: 190, y: 12, width: 8, height: 5, fontSizePt: 10.5, align: "center", bold: true },
  },
  fields: {
    invoiceNo: { x: 152, y: 49, width: 46, height: 6, fontSizePt: 10.5, align: "left" },
    invoiceDate: { x: 152, y: 56.5, width: 46, height: 6, fontSizePt: 10.5, align: "left" },
    reverseCharges: { x: 152, y: 64, width: 46, height: 6, fontSizePt: 10.5, align: "left" },
    partyName: { x: 24, y: 52, width: 98, height: 6, fontSizePt: 10.5, align: "left" },
    partyAddress: { x: 24, y: 59, width: 98, height: 18, fontSizePt: 10, align: "left" },
    subTotal: { x: 172, y: 233, width: 28, height: 6, fontSizePt: 10.5, align: "right", bold: true },
    cgstPercent: { x: 154, y: 240.5, width: 14, height: 6, fontSizePt: 10, align: "right" },
    cgstAmount: { x: 172, y: 240.5, width: 28, height: 6, fontSizePt: 10.5, align: "right", bold: true },
    sgstPercent: { x: 154, y: 248, width: 14, height: 6, fontSizePt: 10, align: "right" },
    sgstAmount: { x: 172, y: 248, width: 28, height: 6, fontSizePt: 10.5, align: "right", bold: true },
    totalAmount: { x: 172, y: 256.5, width: 28, height: 7, fontSizePt: 11, align: "right", bold: true },
    amountInWords: { x: 24, y: 242, width: 116, height: 18, fontSizePt: 10, align: "left" },
  },
  table: {
    startY: 88,
    rowHeight: 5.6,
    fontSizePt: 10,
    columns: [
      { key: "srNo", label: "Sr No", x: 10, width: 11, align: "center" },
      { key: "date", label: "Date", x: 22, width: 23, align: "left" },
      { key: "description", label: "Description", x: 46, width: 67, align: "left" },
      { key: "gpNumber", label: "GP No", x: 114, width: 22, align: "left" },
      { key: "qty", label: "Qty", x: 137, width: 14, align: "right" },
      { key: "rate", label: "Rate", x: 152, width: 20, align: "right" },
      { key: "amount", label: "Amount", x: 173, width: 27, align: "right" },
    ],
  },
};
