"use client";

import { useId, useRef } from "react";
import { ddmmToISO, getTodayDDMM, isoToDDMM } from "@/lib/date";

interface DatePickerDDMMProps {
  label: string;
  value: string;
  onChange: (nextDDMM: string) => void;
}

export function DatePickerDDMM({
  label,
  value,
  onChange,
}: DatePickerDDMMProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const displayValue = value || getTodayDDMM();
  const isoValue = ddmmToISO(displayValue);

  const openPicker = () => {
    const el = inputRef.current;
    if (!el) return;
    if (typeof el.showPicker === "function") {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback to focus if browser blocks programmatic showPicker
      }
    }
    el.focus();
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-slate-800 mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={openPicker}
          className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 hover:border-slate-400 rounded-md text-left text-slate-900 flex items-center justify-between transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
        >
          <span className="font-medium tabular-nums">{displayValue}</span>
          <span className="text-xs text-slate-500">DD/MM</span>
        </button>
        <input
          ref={inputRef}
          id={id}
          type="date"
          value={isoValue}
          aria-label={`${label} (DD/MM)`}
          onChange={(e) => {
            const next = isoToDDMM(e.target.value);
            if (next) {
              onChange(next);
            }
          }}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />
      </div>
    </div>
  );
}
