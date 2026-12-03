"use client";

import { INVOICE_LAYOUT } from "@/config/invoiceLayout";
import { calcLineAmount, formatInvoiceMoney } from "@/lib/invoiceMath";
import type { InvoiceLineItem } from "@/types/invoice";

interface InvoiceLineItemsProps {
  items: InvoiceLineItem[];
  onChange: (nextItems: InvoiceLineItem[]) => void;
  createId: () => string;
  defaultDate: string;
}

export function InvoiceLineItems({
  items,
  onChange,
  createId,
  defaultDate,
}: InvoiceLineItemsProps) {
  const maxRows = INVOICE_LAYOUT.page.maxRows;
  const atOrOverLimit = items.length >= maxRows;

  const handleAddRow = () => {
    onChange([
      ...items,
      {
        id: createId(),
        date: defaultDate,
        description: "",
        gpNumber: "",
        qty: "",
        rate: "",
        amount: 0,
      },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    if (items.length <= 1) return;
    onChange(items.filter((item) => item.id !== id));
  };

  const handleUpdate = (
    id: string,
    field: "date" | "description" | "gpNumber" | "qty" | "rate",
    value: string
  ) => {
    onChange(
      items.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, [field]: value };
        next.amount = calcLineAmount(next.qty, next.rate);
        return next;
      })
    );
  };

  return (
    <section className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Line items
          </h2>
          <p className="text-xs text-slate-500">
            {items.length} of {maxRows} rows used on A4 sheet
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddRow}
          className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
        >
          Add row
        </button>
      </div>

      {atOrOverLimit && (
        <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3.5 py-2.5">
          The pre-printed A4 invoice fits about {maxRows} rows.{" "}
          {items.length > maxRows
            ? `Rows after ${maxRows} will not be printed on the sheet.`
            : "You have reached the single-sheet row limit."}
        </p>
      )}

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="border border-slate-200 rounded-md p-3.5 space-y-3 bg-white"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Sr No {idx + 1}
              </span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveRow(item.id)}
                  className="min-h-[34px] px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-300 rounded-md transition-colors"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={item.date}
                  onChange={(e) =>
                    handleUpdate(item.id, "date", e.target.value)
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description of goods and service
                </label>
                <input
                  type="text"
                  value={item.description}
                  placeholder="e.g. Cotton Bales Transport"
                  onChange={(e) =>
                    handleUpdate(item.id, "description", e.target.value)
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  GP number
                </label>
                <input
                  type="text"
                  value={item.gpNumber}
                  placeholder="GP No"
                  onChange={(e) =>
                    handleUpdate(item.id, "gpNumber", e.target.value)
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Qty
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={item.qty}
                  placeholder="0"
                  onChange={(e) => handleUpdate(item.id, "qty", e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rate
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={item.rate}
                  placeholder="0.00"
                  onChange={(e) =>
                    handleUpdate(item.id, "rate", e.target.value)
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Amount
                </label>
                <div className="min-h-[42px] px-3 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md flex items-center justify-end tabular-nums">
                  {formatInvoiceMoney(item.amount)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
