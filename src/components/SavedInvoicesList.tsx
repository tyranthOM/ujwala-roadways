"use client";

import {
  formatInvoiceMoney,
  formatISODateToDDMMYYYY,
} from "@/lib/invoiceMath";
import type { InvoiceRecord } from "@/types/invoice";

interface SavedInvoicesListProps {
  invoices: InvoiceRecord[];
  activeId: string | null;
  onLoad: (invoice: InvoiceRecord) => void;
  onDelete: (id: string) => void;
}

export function SavedInvoicesList({
  invoices,
  activeId,
  onLoad,
  onDelete,
}: SavedInvoicesListProps) {
  return (
    <aside className="no-print border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Past Invoices
          </h2>
          <p className="text-xs text-slate-500">
            Reopen, edit, or reprint saved invoices
          </p>
        </div>
        <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
          {invoices.length}
        </span>
      </div>

      {invoices.length === 0 ? (
        <p className="text-sm text-slate-500 py-2">
          No invoices saved yet. Save an invoice to access it here anytime.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {invoices.map((inv) => {
            const isActive = activeId === inv.id;
            return (
              <li
                key={inv.id}
                className={`py-3 first:pt-1 last:pb-1 space-y-2 ${
                  isActive ? "bg-slate-50/80 -mx-2 px-2 rounded" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {inv.partyName || "Unnamed party"}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      Inv #{inv.invoiceNo} |{" "}
                      {formatISODateToDDMMYYYY(inv.invoiceDate)} |{" "}
                      {inv.copyType}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                    {formatInvoiceMoney(inv.totalAmount)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onLoad(inv)}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
                  >
                    Open / Reprint
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(inv.id)}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-red-700 bg-white border border-slate-200 hover:border-red-300 rounded-md transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
