"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  formatMonthTitle,
  getCurrentMonthKey,
  getDaysInMonth,
  isDateInMonth,
  shiftMonthKey,
} from "@/lib/dates";
import {
  buildDailyPendingSeries,
  calcDashboardSummary,
  formatINR,
  sortEntriesByDateDesc,
} from "@/lib/money";
import { createSampleEntries } from "@/lib/seed";
import {
  collectUniqueNames,
  duesStorage,
  getSearchSuggestions,
} from "@/lib/duesStorage";
import type { DueEntry } from "@/types/due";
import { DuesAutocompleteInput } from "./DuesAutocompleteInput";
import { DailyPendingChart } from "./DailyPendingChart";
import { DraftStatementModal } from "./DraftStatementModal";
import { DueDetailModal } from "./DueDetailModal";
import { DueFormModal } from "./DueFormModal";
import { DuesTable } from "./DuesTable";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MonthSwitcher } from "./MonthSwitcher";
import { SummaryCards } from "./SummaryCards";

const emptySubscribe = () => () => {};

export function DuesDashboard() {
  const entries = useSyncExternalStore(
    (listener) => duesStorage.subscribe(listener),
    () => duesStorage.listEntries(),
    () => duesStorage.getServerSnapshot()
  );

  const defaultMonth = useSyncExternalStore(
    emptySubscribe,
    () => getCurrentMonthKey(),
    () => "2026-12"
  );

  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [allMonthsMode, setAllMonthsMode] = useState(false);

  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [editingEntry, setEditingEntry] = useState<DueEntry | null | undefined>(
    undefined
  );
  const [showDraft, setShowDraft] = useState(false);

  const activeMonth = selectedMonth ?? defaultMonth;
  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();

  const searchSuggestions = useMemo(
    () => getSearchSuggestions(entries),
    [entries]
  );

  const companySuggestions = useMemo(
    () => collectUniqueNames(entries.map((e) => e.company)),
    [entries]
  );

  const partySuggestions = useMemo(
    () => collectUniqueNames(entries.map((e) => e.partyName)),
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const byPeriod = allMonthsMode
      ? entries
      : entries.filter((entry) => isDateInMonth(entry.date, activeMonth));

    const bySearch = normalizedQuery
      ? byPeriod.filter(
          (entry) =>
            entry.partyName.toLowerCase().includes(normalizedQuery) ||
            entry.company.toLowerCase().includes(normalizedQuery)
        )
      : byPeriod;

    return sortEntriesByDateDesc(bySearch);
  }, [entries, activeMonth, allMonthsMode, normalizedQuery]);

  const summary = useMemo(
    () => calcDashboardSummary(filteredEntries),
    [filteredEntries]
  );

  const daysInMonth = useMemo(() => getDaysInMonth(activeMonth), [activeMonth]);
  const chartSeries = useMemo(
    () =>
      buildDailyPendingSeries(
        allMonthsMode
          ? filteredEntries.filter((e) => isDateInMonth(e.date, activeMonth))
          : filteredEntries,
        daysInMonth
      ),
    [filteredEntries, allMonthsMode, activeMonth, daysInMonth]
  );

  const selectedEntry = useMemo(
    () => entries.find((e) => e.id === selectedEntryId) ?? null,
    [entries, selectedEntryId]
  );

  const periodLabel = allMonthsMode
    ? "All months"
    : formatMonthTitle(activeMonth);

  const handleLoadSample = () => {
    duesStorage.seedEntries(createSampleEntries());
  };

  const handleSaveEntry = (entry: DueEntry) => {
    duesStorage.upsertEntry(entry);
    setEditingEntry(undefined);
    if (selectedEntryId === entry.id) {
      setSelectedEntryId(entry.id);
    }
  };

  const handleDeleteEntry = (id: string) => {
    duesStorage.deleteEntry(id);
    if (selectedEntryId === id) {
      setSelectedEntryId(null);
    }
  };

  const handleRecordPayment = (id: string, amount: number, date: string) => {
    duesStorage.recordPayment(id, amount, date);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="no-print flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#2c3a40]">
              Dues Dashboard
            </h2>
            <p className="text-xs text-slate-500">
              Pending freight and extra charges ledger
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {entries.length === 0 && (
              <button
                type="button"
                onClick={handleLoadSample}
                className="min-h-[40px] px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
              >
                Load sample data
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowDraft(true)}
              className="min-h-[40px] px-4 py-2 text-sm font-semibold text-[#2c3a40] bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
            >
              Make draft
            </button>
            <button
              type="button"
              onClick={() => setEditingEntry(null)}
              className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
            >
              Add due
            </button>
          </div>
        </div>
        {showDraft ? (
          <DraftStatementModal
            entries={filteredEntries}
            periodLabel={periodLabel}
            partyFilterLabel={trimmedQuery || undefined}
            onClose={() => setShowDraft(false)}
          />
        ) : (
          <>
            <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="w-full lg:max-w-md">
                <DuesAutocompleteInput
                  value={searchQuery}
                  onChange={(val) => {
                    setSearchQuery(val);
                    if (!val.trim() && allMonthsMode) {
                      setAllMonthsMode(false);
                    }
                  }}
                  suggestions={searchSuggestions}
                  placeholder="Search by party name or company..."
                  ariaLabel="Search by party name or company"
                />
              </div>

              <MonthSwitcher
                monthKey={activeMonth}
                allMonthsMode={allMonthsMode}
                onPrev={() =>
                  setSelectedMonth(shiftMonthKey(activeMonth, -1))
                }
                onNext={() => setSelectedMonth(shiftMonthKey(activeMonth, 1))}
                onExitAllMonths={() => setAllMonthsMode(false)}
              />
            </div>

            {trimmedQuery && (
              <div className="no-print border border-slate-200 bg-slate-50 rounded-md px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    Party / Company Filter: {trimmedQuery} ({periodLabel})
                  </p>
                  <p className="text-lg sm:text-xl font-semibold text-slate-900 mt-0.5 tabular-nums">
                    Pending total:{" "}
                    <span className="text-[#2d7a5e]">
                      {formatINR(summary.totalPending)}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {!allMonthsMode ? (
                    <button
                      type="button"
                      onClick={() => setAllMonthsMode(true)}
                      className="min-h-[40px] px-3.5 py-2 text-sm font-medium text-[#2d7a5e] bg-white border border-[#2d7a5e]/40 hover:border-[#2d7a5e] rounded-md transition-colors"
                    >
                      See all months for {trimmedQuery}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAllMonthsMode(false)}
                      className="min-h-[40px] px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors"
                    >
                      Show {formatMonthTitle(activeMonth)} only
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowDraft(true)}
                    className="min-h-[40px] px-3.5 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
                  >
                    Make draft
                  </button>
                </div>
              </div>
            )}

            <SummaryCards summary={summary} />

            <DailyPendingChart
              points={chartSeries}
              monthLabel={formatMonthTitle(activeMonth)}
            />

            <DuesTable
              entries={filteredEntries}
              summary={summary}
              onSelectEntry={(entry) => setSelectedEntryId(entry.id)}
            />
          </>
        )}
      </main>

      {selectedEntry && (
        <DueDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntryId(null)}
          onEdit={(entry) => {
            setSelectedEntryId(null);
            setEditingEntry(entry);
          }}
          onDelete={handleDeleteEntry}
          onRecordPayment={handleRecordPayment}
        />
      )}

      {editingEntry !== undefined && (
        <DueFormModal
          initialEntry={editingEntry}
          companySuggestions={companySuggestions}
          partySuggestions={partySuggestions}
          onSave={handleSaveEntry}
          onCancel={() => setEditingEntry(undefined)}
        />
      )}
      <Footer />
    </div>
  );
}
