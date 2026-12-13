import type { DueEntry, DueStatus, ExtraCharge } from "../types/due";

export interface DashboardSummary {
  totalFreight: number;
  totalExtraCharges: number;
  totalBilled: number;
  totalReceived: number;
  totalPending: number;
  openBillsCount: number;
}

export interface DailyPendingPoint {
  date: string;
  day: number;
  pending: number;
  billCount: number;
}

function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function calcExtraChargesTotal(extraCharges: ExtraCharge[]): number {
  return roundMoney(
    extraCharges.reduce(
      (sum, charge) => sum + (Number.isFinite(charge.amount) ? charge.amount : 0),
      0
    )
  );
}

export function calcEntryTotalBilled(
  entry: Pick<DueEntry, "freightAmount" | "extraCharges">
): number {
  const freight = Number.isFinite(entry.freightAmount) ? entry.freightAmount : 0;
  return roundMoney(freight + calcExtraChargesTotal(entry.extraCharges));
}

export function calcEntryPending(
  entry: Pick<DueEntry, "freightAmount" | "extraCharges" | "amountPaid">
): number {
  const billed = calcEntryTotalBilled(entry);
  const paid = Number.isFinite(entry.amountPaid) ? entry.amountPaid : 0;
  return roundMoney(billed - paid);
}

export function deriveDueStatus(
  freightAmount: number,
  extraCharges: ExtraCharge[],
  amountPaid: number
): DueStatus {
  const pending = calcEntryPending({ freightAmount, extraCharges, amountPaid });
  if (pending <= 0) return "Paid";
  if (amountPaid > 0) return "Part paid";
  return "Pending";
}

export function calcDashboardSummary(entries: DueEntry[]): DashboardSummary {
  let totalFreight = 0;
  let totalExtraCharges = 0;
  let totalBilled = 0;
  let totalReceived = 0;
  let totalPending = 0;
  let openBillsCount = 0;

  for (const entry of entries) {
    const freight = Number.isFinite(entry.freightAmount) ? entry.freightAmount : 0;
    const extra = calcExtraChargesTotal(entry.extraCharges);
    const billed = roundMoney(freight + extra);
    const paid = Number.isFinite(entry.amountPaid) ? entry.amountPaid : 0;
    const pending = roundMoney(billed - paid);

    totalFreight = roundMoney(totalFreight + freight);
    totalExtraCharges = roundMoney(totalExtraCharges + extra);
    totalBilled = roundMoney(totalBilled + billed);
    totalReceived = roundMoney(totalReceived + paid);
    totalPending = roundMoney(totalPending + pending);

    if (pending > 0) {
      openBillsCount += 1;
    }
  }

  return {
    totalFreight,
    totalExtraCharges,
    totalBilled,
    totalReceived,
    totalPending,
    openBillsCount,
  };
}

export function buildDailyPendingSeries(
  entries: DueEntry[],
  daysInMonth: string[]
): DailyPendingPoint[] {
  const map = new Map<string, { pending: number; billCount: number }>();

  for (const entry of entries) {
    const pending = calcEntryPending(entry);
    const prev = map.get(entry.date) ?? { pending: 0, billCount: 0 };
    map.set(entry.date, {
      pending: roundMoney(prev.pending + Math.max(0, pending)),
      billCount: prev.billCount + 1,
    });
  }

  return daysInMonth.map((dateStr, idx) => {
    const bucket = map.get(dateStr) ?? { pending: 0, billCount: 0 };
    return {
      date: dateStr,
      day: idx + 1,
      pending: bucket.pending,
      billCount: bucket.billCount,
    };
  });
}

export function sortEntriesByDateDesc(entries: DueEntry[]): DueEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.billNo.localeCompare(a.billNo, undefined, { numeric: true });
  });
}

const inrWholeFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? roundMoney(amount) : 0;
  const isNegative = safe < 0;
  const absVal = Math.abs(safe);
  const formatted = Number.isInteger(absVal)
    ? inrWholeFormatter.format(absVal)
    : inrDecimalFormatter.format(absVal);
  return isNegative ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatINRCompactLabel(amount: number): string | null {
  const absVal = Math.abs(amount);
  if (absVal >= 1_00_00_000) {
    return `${(amount / 1_00_00_000).toFixed(2)} crore`;
  }
  if (absVal >= 1_00_000) {
    return `${(amount / 1_00_000).toFixed(2)} lakh`;
  }
  return null;
}
