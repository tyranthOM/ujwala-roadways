import { amountToIndianWords } from "./amountInWords";
import type { InvoiceLineItem } from "@/types/invoice";

function roundTwo(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function calcLineAmount(qtyRaw: string, rateRaw: string): number {
  const qty = Number(qtyRaw);
  const rate = Number(rateRaw);
  if (!Number.isFinite(qty) || !Number.isFinite(rate)) return 0;
  return roundTwo(qty * rate);
}

export interface InvoiceTotals {
  subTotal: number;
  cgstAmount: number;
  sgstAmount: number;
  totalAmount: number;
  autoAmountInWords: string;
}

export function calcInvoiceTotals(
  items: InvoiceLineItem[],
  cgstPercent: number,
  sgstPercent: number
): InvoiceTotals {
  const subTotal = roundTwo(
    items.reduce((sum, item) => sum + calcLineAmount(item.qty, item.rate), 0)
  );
  const safeCgst = Number.isFinite(cgstPercent) ? cgstPercent : 0;
  const safeSgst = Number.isFinite(sgstPercent) ? sgstPercent : 0;
  const cgstAmount = roundTwo((subTotal * safeCgst) / 100);
  const sgstAmount = roundTwo((subTotal * safeSgst) / 100);
  const totalAmount = roundTwo(subTotal + cgstAmount + sgstAmount);

  return {
    subTotal,
    cgstAmount,
    sgstAmount,
    totalAmount,
    autoAmountInWords: amountToIndianWords(totalAmount),
  };
}

export function formatInvoiceMoney(value: number): string {
  const safe = roundTwo(value);
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatISODateToDDMMYYYY(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}
