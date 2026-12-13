"use client";

import { useState } from "react";
import { formatDisplayDate, getTodayISO } from "@/lib/dates";
import {
  calcEntryPending,
  calcEntryTotalBilled,
  calcExtraChargesTotal,
  formatINR,
} from "@/lib/money";
import type { DueEntry } from "@/types/due";

interface DueDetailModalProps {
  entry: DueEntry;
  onClose: () => void;
  onEdit: (entry: DueEntry) => void;
  onDelete: (id: string) => void;
  onRecordPayment: (id: string, amount: number, date: string) => void;
}

export function DueDetailModal({
  entry,
  onClose,
  onEdit,
  onDelete,
  onRecordPayment,
}: DueDetailModalProps) {
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => getTodayISO());
  const [payError, setPayError] = useState<string | null>(null);

  const extraTotal = calcExtraChargesTotal(entry.extraCharges);
  const billed = calcEntryTotalBilled(entry);
  const pending = calcEntryPending(entry);

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(payAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setPayError("Enter a valid payment amount greater than 0.");
      return;
    }
    onRecordPayment(entry.id, numeric, payDate || getTodayISO());
    setPayAmount("");
    setPayError(null);
  };

  return (
    <div
      className="no-print fixed inset-0 z-40 bg-slate-900/40 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Bill ${entry.billNo} details`}
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-md shadow-lg p-5 sm:p-6 space-y-6 my-8">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Bill {entry.billNo} | {formatDisplayDate(entry.date)}
            </p>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">
              {entry.partyName}
            </h2>
            <p className="text-sm text-slate-600">
              Company: {entry.company}
              {entry.baleNumbers ? ` | Bales: ${entry.baleNumbers}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 border border-slate-300 rounded-md transition-colors"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="border border-slate-200 rounded-md p-3">
            <p className="text-xs text-slate-500">Freight</p>
            <p className="font-semibold text-slate-900 mt-1 tabular-nums">
              {formatINR(entry.freightAmount)}
            </p>
          </div>
          <div className="border border-slate-200 rounded-md p-3">
            <p className="text-xs text-slate-500">Extra charges</p>
            <p className="font-semibold text-slate-900 mt-1 tabular-nums">
              {formatINR(extraTotal)}
            </p>
          </div>
          <div className="border border-slate-200 rounded-md p-3">
            <p className="text-xs text-slate-500">Paid</p>
            <p className="font-semibold text-slate-900 mt-1 tabular-nums">
              {formatINR(entry.amountPaid)}
            </p>
          </div>
          <div className="border-2 border-[#2d7a5e] rounded-md p-3">
            <p className="text-xs text-slate-600">Pending ({entry.status})</p>
            <p className="font-semibold text-[#2d7a5e] mt-1 tabular-nums">
              {formatINR(pending)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="border border-slate-200 rounded-md p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Extra charges
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                Billed total: {formatINR(billed)}
              </span>
            </div>
            {entry.extraCharges.length === 0 ? (
              <p className="text-xs text-slate-500">No extra charges added.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {entry.extraCharges.map((charge) => (
                  <li
                    key={charge.id}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-700">{charge.label}</span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {formatINR(charge.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border border-slate-200 rounded-md p-4 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Payments</h3>
            {entry.payments.length === 0 ? (
              <p className="text-xs text-slate-500">
                {entry.amountPaid > 0
                  ? `Initial paid amount: ${formatINR(entry.amountPaid)}`
                  : "No payments recorded yet."}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {entry.payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-600 tabular-nums">
                      {formatDisplayDate(payment.date)}
                    </span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {formatINR(payment.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {entry.remarks && (
          <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 text-sm">
            <span className="font-medium text-slate-800 mr-1.5">Remarks:</span>
            <span className="text-slate-700">{entry.remarks}</span>
          </div>
        )}

        <form
          onSubmit={handlePaymentSubmit}
          className="border border-slate-200 rounded-md p-4 bg-slate-50/70 space-y-3"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            Record payment
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label
                htmlFor="detail-pay-amount"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Amount (INR)
              </label>
              <input
                id="detail-pay-amount"
                type="number"
                min="1"
                step="any"
                value={payAmount}
                placeholder="e.g. 5000"
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="detail-pay-date"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Payment date
              </label>
              <input
                id="detail-pay-date"
                type="date"
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <button
              type="submit"
              className="sm:col-span-3 min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
            >
              Add payment
            </button>
          </div>
          {payError && <p className="text-xs text-red-600">{payError}</p>}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            className="min-h-[42px] px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 hover:border-red-400 rounded-md transition-colors"
          >
            Delete bill
          </button>

          <button
            type="button"
            onClick={() => onEdit(entry)}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
          >
            Edit full details
          </button>
        </div>
      </div>
    </div>
  );
}
