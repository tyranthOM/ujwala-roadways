"use client";

import type { DispatchEntry } from "@/types/dispatch";

interface SavedEntriesListProps {
  entries: DispatchEntry[];
  activeId: string | null;
  onSelect: (entry: DispatchEntry) => void;
  onQuotation: (entry: DispatchEntry) => void;
  onDelete: (id: string) => void;
}

export function SavedEntriesList({
  entries,
  activeId,
  onSelect,
  onQuotation,
  onDelete,
}: SavedEntriesListProps) {
  return (
    <aside className="no-print border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Saved Entries
          </h2>
          <p className="text-xs text-slate-500">
            Stored locally in this browser
          </p>
        </div>
        <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
          {entries.length}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500 py-4">
          No entries saved yet. Fill out the form and choose Save entry to log a
          dispatch here.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {entries.map((entry) => {
            const isSelected = activeId === entry.id;
            return (
              <li
                key={entry.id}
                className={`py-3.5 first:pt-1 last:pb-1 space-y-2 ${
                  isSelected ? "bg-slate-50/80 -mx-2 px-2 rounded" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {entry.company}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {entry.parties.length}{" "}
                      {entry.parties.length === 1 ? "party" : "parties"}
                      {entry.transport ? ` | ${entry.transport}` : ""}
                      {entry.lrNo ? ` | LR ${entry.lrNo}` : ""}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-700 tabular-nums shrink-0">
                    {entry.date}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelect(entry)}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuotation(entry)}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#2d7a5e] bg-white border border-[#2d7a5e]/40 hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
                  >
                    Quotation
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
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
