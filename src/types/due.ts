export type DueStatus = "Pending" | "Part paid" | "Paid";

export interface ExtraCharge {
  id: string;
  label: string;
  amount: number;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export interface DueEntry {
  id: string;
  company: string;
  partyName: string;
  billNo: string;
  baleNumbers?: string;
  date: string; // YYYY-MM-DD
  freightAmount: number;
  extraCharges: ExtraCharge[];
  amountPaid: number;
  payments: PaymentRecord[];
  status: DueStatus;
  remarks?: string;
}
