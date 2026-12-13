"use client";

import { useState } from "react";
import { getTodayISO } from "@/lib/dates";
import {
  calcEntryPending,
  deriveDueStatus,
  formatINR,
} from "@/lib/money";
import type { DueEntry, ExtraCharge, PaymentRecord } from "@/types/due";
import { DuesAutocompleteInput } from "./DuesAutocompleteInput";

interface DueFormModalProps {
  initialEntry: DueEntry | null;
  companySuggestions: string[];
  partySuggestions: string[];
  onSave: (entry: DueEntry) => void;
  onCancel: () => void;
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function DueFormModal({
  initialEntry,
  companySuggestions,
  partySuggestions,
  onSave,
  onCancel,
}: DueFormModalProps) {
  const [company, setCompany] = useState(initialEntry?.company ?? "");
  const [partyName, setPartyName] = useState(initialEntry?.partyName ?? "");
  const [billNo, setBillNo] = useState(initialEntry?.billNo ?? "");
  const [baleNumbers, setBaleNumbers] = useState(
    initialEntry?.baleNumbers ?? ""
  );
  const [date, setDate] = useState(initialEntry?.date ?? getTodayISO());
  const [freightText, setFreightText] = useState(
    initialEntry ? String(initialEntry.freightAmount) : ""
  );
  const [extraCharges, setExtraCharges] = useState<ExtraCharge[]>(
    initialEntry?.extraCharges.map((c) => ({ ...c })) ?? []
  );
  const [amountPaidText, setAmountPaidText] = useState(
    initialEntry ? String(initialEntry.amountPaid) : "0"
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(
    initialEntry?.payments.map((p) => ({ ...p })) ?? []
  );
  const [remarks, setRemarks] = useState(initialEntry?.remarks ?? "");

  const [newPaymentAmount, setNewPaymentAmount] = useState("");
  const [newPaymentDate, setNewPaymentDate] = useState(() => getTodayISO());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const parsedFreight = Number(freightText) || 0;
  const parsedPaid = Number(amountPaidText) || 0;
  const liveStatus = deriveDueStatus(parsedFreight, extraCharges, parsedPaid);
  const livePending = calcEntryPending({
    freightAmount: parsedFreight,
    extraCharges,
    amountPaid: parsedPaid,
  });

  const handleAddCharge = () => {
    setExtraCharges((prev) => [
      ...prev,
      { id: makeId("chg"), label: "", amount: 0 },
    ]);
  };

  const handleUpdateCharge = (
    id: string,
    field: "label" | "amount",
    raw: string
  ) => {
    setExtraCharges((prev) =>
      prev.map((charge) => {
        if (charge.id !== id) return charge;
        if (field === "label") return { ...charge, label: raw };
        return { ...charge, amount: Number(raw) || 0 };
      })
    );
  };

  const handleRemoveCharge = (id: string) => {
    setExtraCharges((prev) => prev.filter((c) => c.id !== id));
  };

  const handleRecordPayment = () => {
    const amt = Number(newPaymentAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setErrorMsg("Enter a valid payment amount greater than 0.");
      return;
    }
    const nextPaid = parsedPaid + amt;
    setAmountPaidText(String(nextPaid));
    setPayments((prev) => [
      ...prev,
      { id: makeId("pay"), amount: amt, date: newPaymentDate || getTodayISO() },
    ]);
    setNewPaymentAmount("");
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) {
      setErrorMsg("Company name is required.");
      return;
    }
    if (!partyName.trim()) {
      setErrorMsg("Party name is required.");
      return;
    }
    if (!billNo.trim()) {
      setErrorMsg("Bill number is required.");
      return;
    }
    if (!date) {
      setErrorMsg("Bill date is required.");
      return;
    }

    const cleanCharges = extraCharges
      .map((c) => ({
        id: c.id,
        label: c.label.trim(),
        amount: Number.isFinite(c.amount) ? c.amount : 0,
      }))
      .filter((c) => c.label.length > 0 || c.amount > 0);

    const entry: DueEntry = {
      id: initialEntry?.id ?? makeId("due"),
      company: company.trim(),
      partyName: partyName.trim(),
      billNo: billNo.trim(),
      baleNumbers: baleNumbers.trim() || undefined,
      date,
      freightAmount: parsedFreight,
      extraCharges: cleanCharges,
      amountPaid: parsedPaid,
      payments,
      status: deriveDueStatus(parsedFreight, cleanCharges, parsedPaid),
      remarks: remarks.trim() || undefined,
    };

    onSave(entry);
  };

  return (
    <div
      className="no-print fixed inset-0 z-40 bg-slate-900/40 flex items-start justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={initialEntry ? "Edit due entry" : "Add due entry"}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-md shadow-lg p-5 sm:p-6 space-y-5 my-6"
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {initialEntry ? `Edit Bill ${initialEntry.billNo}` : "Add Due"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Status: <span className="font-semibold">{liveStatus}</span> |
              Pending:{" "}
              <span className="font-semibold text-[#2d7a5e] tabular-nums">
                {formatINR(livePending)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 border border-slate-300 rounded-md transition-colors"
          >
            Cancel
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DuesAutocompleteInput
            label="Company"
            value={company}
            onChange={setCompany}
            suggestions={companySuggestions}
            placeholder="Sender company"
            required
          />
          <DuesAutocompleteInput
            label="Party name"
            value={partyName}
            onChange={setPartyName}
            suggestions={partySuggestions}
            placeholder="Receiving party"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="due-bill-no"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Bill number<span className="text-red-600 ml-1">*</span>
            </label>
            <input
              id="due-bill-no"
              type="text"
              value={billNo}
              placeholder="e.g. 3816"
              onChange={(e) => setBillNo(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-base bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
            />
          </div>

          <div>
            <label
              htmlFor="due-bales"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Bale numbers
            </label>
            <input
              id="due-bales"
              type="text"
              value={baleNumbers}
              placeholder="Optional"
              onChange={(e) => setBaleNumbers(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-base bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
            />
          </div>

          <div>
            <label
              htmlFor="due-date"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Date<span className="text-red-600 ml-1">*</span>
            </label>
            <input
              id="due-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-base bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="due-freight"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Freight amount (INR)<span className="text-red-600 ml-1">*</span>
            </label>
            <input
              id="due-freight"
              type="number"
              min="0"
              step="any"
              value={freightText}
              placeholder="0"
              onChange={(e) => setFreightText(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-base bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
            />
          </div>

          <div>
            <label
              htmlFor="due-paid"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Amount paid so far (INR)
            </label>
            <input
              id="due-paid"
              type="number"
              min="0"
              step="any"
              value={amountPaidText}
              onChange={(e) => setAmountPaidText(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-base bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
            />
          </div>
        </div>

        <div className="border border-slate-200 rounded-md p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Extra charges
            </h3>
            <button
              type="button"
              onClick={handleAddCharge}
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
            >
              Add charge
            </button>
          </div>

          {extraCharges.length === 0 ? (
            <p className="text-xs text-slate-500">
              Optional charges such as Unloading, Detention, or Hamali.
            </p>
          ) : (
            <div className="space-y-2.5">
              {extraCharges.map((charge) => (
                <div
                  key={charge.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    value={charge.label}
                    placeholder="Charge label (e.g. Unloading)"
                    aria-label="Extra charge label"
                    onChange={(e) =>
                      handleUpdateCharge(charge.id, "label", e.target.value)
                    }
                    className="sm:col-span-6 min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={charge.amount || ""}
                    placeholder="Amount"
                    aria-label="Extra charge amount"
                    onChange={(e) =>
                      handleUpdateCharge(charge.id, "amount", e.target.value)
                    }
                    className="sm:col-span-4 min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveCharge(charge.id)}
                    className="sm:col-span-2 min-h-[42px] px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 border border-slate-300 hover:border-red-300 rounded-md transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-slate-200 rounded-md p-4 bg-slate-50/70 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Record payment
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div className="sm:col-span-5">
              <label
                htmlFor="form-new-pay-amt"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Payment amount (INR)
              </label>
              <input
                id="form-new-pay-amt"
                type="number"
                min="1"
                step="any"
                value={newPaymentAmount}
                placeholder="e.g. 5000"
                onChange={(e) => setNewPaymentAmount(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="form-new-pay-date"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Payment date
              </label>
              <input
                id="form-new-pay-date"
                type="date"
                value={newPaymentDate}
                onChange={(e) => setNewPaymentDate(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <button
              type="button"
              onClick={handleRecordPayment}
              className="sm:col-span-3 min-h-[42px] px-3 py-2 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
            >
              Add to paid
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="due-remarks"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Remarks
          </label>
          <textarea
            id="due-remarks"
            rows={2}
            value={remarks}
            placeholder="Optional remarks"
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          />
        </div>

        {errorMsg && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3.5 py-2">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:border-slate-400 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            {initialEntry ? "Save changes" : "Save due"}
          </button>
        </div>
      </form>
    </div>
  );
}
