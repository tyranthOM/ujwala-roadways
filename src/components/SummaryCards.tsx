"use client";

import {
  formatINR,
  formatINRCompactLabel,
  type DashboardSummary,
} from "@/lib/money";

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const pendingHint = formatINRCompactLabel(summary.totalPending);
  const billedHint = formatINRCompactLabel(summary.totalBilled);
  const receivedHint = formatINRCompactLabel(summary.totalReceived);

  return (
    <section
      aria-label="Summary totals"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <div className="border-2 border-[#2d7a5e] rounded-md bg-white p-5">
        <p className="text-sm font-medium text-slate-600">Total pending</p>
        <p className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#2d7a5e] tabular-nums">
          {formatINR(summary.totalPending)}
        </p>
        {pendingHint && (
          <p className="mt-1 text-xs font-medium text-slate-500">
            {pendingHint}
          </p>
        )}
      </div>

      <div className="border border-slate-200 rounded-md bg-white p-5">
        <p className="text-sm font-medium text-slate-600">Total billed</p>
        <p className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {formatINR(summary.totalBilled)}
        </p>
        {billedHint && (
          <p className="mt-1 text-xs font-medium text-slate-500">
            {billedHint}
          </p>
        )}
      </div>

      <div className="border border-slate-200 rounded-md bg-white p-5">
        <p className="text-sm font-medium text-slate-600">Total received</p>
        <p className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {formatINR(summary.totalReceived)}
        </p>
        {receivedHint && (
          <p className="mt-1 text-xs font-medium text-slate-500">
            {receivedHint}
          </p>
        )}
      </div>

      <div className="border border-slate-200 rounded-md bg-white p-5">
        <p className="text-sm font-medium text-slate-600">Open bills</p>
        <p className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {summary.openBillsCount}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Pending or part paid
        </p>
      </div>
    </section>
  );
}
