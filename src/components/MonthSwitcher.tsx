"use client";

import { formatMonthTitle } from "@/lib/dates";

interface MonthSwitcherProps {
  monthKey: string;
  allMonthsMode: boolean;
  onPrev: () => void;
  onNext: () => void;
  onExitAllMonths: () => void;
}

export function MonthSwitcher({
  monthKey,
  allMonthsMode,
  onPrev,
  onNext,
  onExitAllMonths,
}: MonthSwitcherProps) {
  if (allMonthsMode) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-base sm:text-lg font-semibold text-slate-900">
          All months
        </span>
        <button
          type="button"
          onClick={onExitAllMonths}
          className="min-h-[42px] px-3.5 py-2 text-sm font-medium text-[#2d7a5e] bg-white border border-[#2d7a5e]/40 hover:border-[#2d7a5e] rounded-md transition-colors"
        >
          Back to {formatMonthTitle(monthKey)}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous month"
        className="min-h-[44px] px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
      >
        Previous
      </button>
      <div className="min-w-[165px] text-center px-3 py-2 text-base sm:text-lg font-semibold text-slate-900">
        {formatMonthTitle(monthKey)}
      </div>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next month"
        className="min-h-[44px] px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
      >
        Next
      </button>
    </div>
  );
}
