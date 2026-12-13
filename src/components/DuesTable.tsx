"use client";

import { formatDisplayDate } from "@/lib/dates";
import {
  calcEntryPending,
  calcExtraChargesTotal,
  formatINR,
  type DashboardSummary,
} from "@/lib/money";
import type { DueEntry } from "@/types/due";

interface DuesTableProps {
  entries: DueEntry[];
  summary: DashboardSummary;
  onSelectEntry: (entry: DueEntry) => void;
}

function statusClasses(status: DueEntry["status"]): string {
  switch (status) {
    case "Paid":
      return "text-[#2d7a5e] bg-[#2d7a5e]/10 border-[#2d7a5e]/20";
    case "Part paid":
      return "text-amber-800 bg-amber-50 border-amber-200";
    default:
      return "text-slate-800 bg-slate-100 border-slate-200";
  }
}

export function DuesTable({
  entries,
  summary,
  onSelectEntry,
}: DuesTableProps) {
  return (
    <section className="border border-slate-200 rounded-md bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm sm:text-base">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-600">
              <th className="py-3.5 px-4 font-semibold">Date</th>
              <th className="py-3.5 px-4 font-semibold">Company</th>
              <th className="py-3.5 px-4 font-semibold">Party</th>
              <th className="py-3.5 px-4 font-semibold">Bill number</th>
              <th className="py-3.5 px-4 font-semibold text-right">Freight</th>
              <th className="py-3.5 px-4 font-semibold text-right">
                Extra charges
              </th>
              <th className="py-3.5 px-4 font-semibold text-right">Paid</th>
              <th className="py-3.5 px-4 font-semibold text-right">Pending</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {entries.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 px-4 text-center text-sm text-slate-500"
                >
                  No entries match this month and search filter.
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const extra = calcExtraChargesTotal(entry.extraCharges);
                const pending = calcEntryPending(entry);

                return (
                  <tr
                    key={entry.id}
                    onClick={() => onSelectEntry(entry)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectEntry(entry);
                      }
                    }}
                    tabIndex={0}
                    className="hover:bg-slate-50 focus:bg-slate-50 focus:outline-none cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap tabular-nums">
                      {formatDisplayDate(entry.date)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-800">
                      {entry.company}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900">
                        {entry.partyName}
                      </div>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 text-[11px] font-medium border rounded ${statusClasses(
                          entry.status
                        )}`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 tabular-nums">
                      {entry.billNo}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-800 whitespace-nowrap tabular-nums">
                      {formatINR(entry.freightAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-800 whitespace-nowrap tabular-nums">
                      {formatINR(extra)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-700 whitespace-nowrap tabular-nums">
                      {formatINR(entry.amountPaid)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      {formatINR(pending)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {entries.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900">
                <td colSpan={4} className="py-3.5 px-4 text-sm">
                  Total ({entries.length}{" "}
                  {entries.length === 1 ? "bill" : "bills"})
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                  {formatINR(summary.totalFreight)}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                  {formatINR(summary.totalExtraCharges)}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                  {formatINR(summary.totalReceived)}
                </td>
                <td className="py-3.5 px-4 text-right text-[#2d7a5e] whitespace-nowrap tabular-nums">
                  {formatINR(summary.totalPending)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  );
}
