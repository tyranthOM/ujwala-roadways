import { formatDisplayDate } from "./dates";
import {
  calcDashboardSummary,
  calcEntryPending,
  calcExtraChargesTotal,
  formatINR,
} from "./money";
import type { DueEntry } from "../types/due";

export function buildDraftStatementText(params: {
  entries: DueEntry[];
  periodLabel: string;
  partyFilterLabel?: string;
}): string {
  const { entries, periodLabel, partyFilterLabel } = params;
  const summary = calcDashboardSummary(entries);

  const lines: string[] = [
    "UJWALA ROADWAYS",
    "Transport and Logistics | Payment Statement",
    `Period: ${periodLabel}`,
  ];

  if (partyFilterLabel) {
    lines.push(`Party / Filter: ${partyFilterLabel}`);
  }

  lines.push("Contact: 7715939937 | ujwalaroadways26@gmail.com");
  lines.push("------------------------------------------------------------");

  if (entries.length === 0) {
    lines.push("No bills found in this view.");
    return lines.join("\n");
  }

  entries.forEach((entry, index) => {
    const extra = calcExtraChargesTotal(entry.extraCharges);
    const pending = calcEntryPending(entry);
    lines.push(
      `${index + 1}. Bill ${entry.billNo} | Date: ${formatDisplayDate(entry.date)} | Party: ${entry.partyName} (${entry.company})`
    );
    lines.push(
      `   Freight: ${formatINR(entry.freightAmount)} | Extra: ${formatINR(extra)} | Paid: ${formatINR(entry.amountPaid)} | Pending: ${formatINR(pending)}`
    );
    if (entry.extraCharges.length > 0) {
      const chargeDetails = entry.extraCharges
        .map((c) => `${c.label}: ${formatINR(c.amount)}`)
        .join(", ");
      lines.push(`   Extra charges: ${chargeDetails}`);
    }
  });

  lines.push("------------------------------------------------------------");
  lines.push(`Total Billed:   ${formatINR(summary.totalBilled)}`);
  lines.push(`Total Received: ${formatINR(summary.totalReceived)}`);
  lines.push(`GRAND TOTAL PENDING: ${formatINR(summary.totalPending)}`);

  return lines.join("\n");
}
