"use client";

import { useId } from "react";
import { parseBaleNumbers } from "@/lib/bales";
import type { PartyValidationError } from "@/lib/validation";
import type { PartyAddOn, PartyDraft } from "@/types/dispatch";
import { PartyAddOns } from "./PartyAddOns";

interface PartyRowProps {
  displayNumber: number;
  party: PartyDraft;
  canRemove: boolean;
  error?: PartyValidationError;
  onChange: (updated: PartyDraft) => void;
  onRemove: () => void;
  createId: () => string;
}

export function PartyRow({
  displayNumber,
  party,
  canRemove,
  error,
  onChange,
  onRemove,
  createId,
}: PartyRowProps) {
  const baseId = useId();
  const parsedBales = parseBaleNumbers(party.baleNumbers);

  const updateField = (
    field: "name" | "billNo" | "baleCount" | "baleNumbers",
    value: string
  ) => {
    onChange({ ...party, [field]: value });
  };

  const updateAddOns = (nextAddOns: PartyAddOn[]) => {
    onChange({ ...party, addOns: nextAddOns });
  };

  return (
    <div className="border border-slate-200 rounded-md p-4 bg-white space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-800">
          Party {displayNumber}
        </h3>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-300 rounded-md transition-colors"
          >
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`${baseId}-name`}
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Party name<span className="text-red-600 ml-1">*</span>
          </label>
          <input
            id={`${baseId}-name`}
            type="text"
            value={party.name}
            placeholder="Receiver / party name"
            aria-invalid={Boolean(error?.name)}
            onChange={(e) => updateField("name", e.target.value)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${
              error?.name
                ? "border-red-500"
                : "border-slate-300 hover:border-slate-400"
            }`}
          />
          {error?.name && (
            <p className="mt-1.5 text-xs text-red-600">{error.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${baseId}-bill`}
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Bill number<span className="text-red-600 ml-1">*</span>
          </label>
          <input
            id={`${baseId}-bill`}
            type="text"
            value={party.billNo}
            placeholder="e.g. 3816"
            aria-invalid={Boolean(error?.billNo)}
            onChange={(e) => updateField("billNo", e.target.value)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${
              error?.billNo
                ? "border-red-500"
                : "border-slate-300 hover:border-slate-400"
            }`}
          />
          {error?.billNo && (
            <p className="mt-1.5 text-xs text-red-600">{error.billNo}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-4">
          <label
            htmlFor={`${baseId}-count`}
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Bale count
          </label>
          <input
            id={`${baseId}-count`}
            type="text"
            inputMode="numeric"
            value={party.baleCount}
            placeholder={
              parsedBales.estimatedCount !== null
                ? String(parsedBales.estimatedCount)
                : "e.g. 10"
            }
            onChange={(e) =>
              updateField("baleCount", e.target.value.replace(/\D/g, ""))
            }
            className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 hover:border-slate-400 rounded-md text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          />
        </div>

        <div className="sm:col-span-8">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor={`${baseId}-numbers`}
              className="block text-sm font-medium text-slate-800"
            >
              Bale numbers
            </label>
            {parsedBales.estimatedCount !== null &&
              party.baleCount.trim() === "" && (
                <button
                  type="button"
                  onClick={() =>
                    updateField("baleCount", String(parsedBales.estimatedCount))
                  }
                  className="text-xs font-medium text-[#2d7a5e] hover:underline"
                >
                  Use count: {parsedBales.estimatedCount}
                </button>
              )}
          </div>
          <input
            id={`${baseId}-numbers`}
            type="text"
            value={party.baleNumbers}
            placeholder="13289 to 13298 or 13225, 13226"
            onChange={(e) => updateField("baleNumbers", e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 hover:border-slate-400 rounded-md text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          />
        </div>
      </div>

      <PartyAddOns
        addOns={party.addOns}
        onChange={updateAddOns}
        createId={createId}
      />
    </div>
  );
}
