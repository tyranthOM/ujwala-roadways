export type CopyType = "Original" | "Duplicate" | "Triplicate";
export type CopySelection = CopyType | "All";

export interface InvoiceLineItem {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  gpNumber: string;
  qty: string;
  rate: string;
  amount: number;
}

export interface InvoiceRecord {
  id: string;
  invoiceNo: string;
  invoiceDate: string; // YYYY-MM-DD
  reverseCharges: "Yes" | "No";
  partyName: string;
  partyPhone?: string;
  partyAddress: string;
  items: InvoiceLineItem[];
  cgstPercent: number;
  sgstPercent: number;
  subTotal: number;
  cgstAmount: number;
  sgstAmount: number;
  totalAmount: number;
  amountInWords: string;
  amountInWordsEdited: boolean;
  copyType: CopySelection;
  updatedAt: string;
}

export interface CalibrationSettings {
  offsetXMm: number;
  offsetYMm: number;
  scale: number;
}
