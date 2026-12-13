"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  exportRecordsToCsv,
  learnedRulesStorage,
  ocrRecordsStorage,
} from "@/lib/ocrStorage";
import type { LearnableFieldKey, ScannedDocumentRecord } from "@/types/ocr";
import { RecordCard } from "./RecordCard";
import { ScanUploader } from "./ScanUploader";
import { SideBySideReview } from "./SideBySideReview";

export function OcrWorkspace() {
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const records = useSyncExternalStore(
    (listener) => ocrRecordsStorage.subscribe(listener),
    () => ocrRecordsStorage.listRecords(),
    () => ocrRecordsStorage.getServerSnapshot()
  );

  const rules = useSyncExternalStore(
    (listener) => learnedRulesStorage.subscribe(listener),
    () => learnedRulesStorage.listRules(),
    () => learnedRulesStorage.getServerSnapshot()
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [reviewRecordId, setReviewRecordId] = useState<string | null>(null);
  const [showRules, setShowRules] = useState(false);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const d = dateFilter.trim().toLowerCase();

    return records.filter((rec) => {
      const matchesSearch =
        !q ||
        rec.partyName.value.toLowerCase().includes(q) ||
        rec.challanNo.value.toLowerCase().includes(q) ||
        rec.gpNo.value.toLowerCase().includes(q) ||
        rec.company.value.toLowerCase().includes(q);

      const matchesDate = !d || rec.date.value.toLowerCase().includes(d);
      return matchesSearch && matchesDate;
    });
  }, [records, searchQuery, dateFilter]);

  const reviewRecord = useMemo(
    () => records.find((r) => r.id === reviewRecordId) ?? null,
    [records, reviewRecordId]
  );

  const handleScanned = (newRecords: ScannedDocumentRecord[]) => {
    for (const rec of newRecords) {
      ocrRecordsStorage.saveRecord(rec);
    }
  };

  const handleExportCsv = () => {
    if (records.length === 0) return;
    const csv = exportRecordsToCsv(filteredRecords);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ujwala-ocr-records-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRememberRule = (
    companyPattern: string,
    field: LearnableFieldKey,
    labelText: string
  ) => {
    learnedRulesStorage.addRule({
      id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      companyPattern,
      field,
      labelText,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#2c3a40]">
            Challan &amp; Gate Pass OCR
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Runs privately on your device. Images and PDFs never leave your browser.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
            >
              Export CSV ({filteredRecords.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setReviewRecordId(null);
                uploadInputRef.current?.click();
              }}
              className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
            >
              Scan another
            </button>
          </div>
        )}
      </div>

      {reviewRecord ? (
        <SideBySideReview
          record={reviewRecord}
          onUpdate={(updated) => ocrRecordsStorage.saveRecord(updated)}
          onClose={() => setReviewRecordId(null)}
        />
      ) : (
        <>
          <ScanUploader
            inputRef={uploadInputRef}
            onScanned={handleScanned}
          />

          {records.length > 0 ? (
            <>
              <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    placeholder="Search party name, challan no., or GP no."
                    aria-label="Search scanned records"
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="sm:col-span-8 min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                  />
                  <input
                    type="text"
                    value={dateFilter}
                    placeholder="Filter date (DD/MM/YYYY)"
                    aria-label="Filter by date"
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="sm:col-span-4 min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                  />
                </div>

                {rules.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowRules((v) => !v)}
                    className="min-h-[42px] px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors shrink-0"
                  >
                    Learned rules ({rules.length})
                  </button>
                )}
              </section>

              {showRules && rules.length > 0 && (
                <section className="border border-slate-200 rounded-md bg-slate-50 p-4 space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Saved Layout Keyword Rules
                  </h3>
                  <ul className="divide-y divide-slate-200 text-xs">
                    {rules.map((rule) => (
                      <li
                        key={rule.id}
                        className="py-2 flex items-center justify-between gap-3"
                      >
                        <span className="text-slate-700">
                          <strong>{rule.companyPattern || "Any company"}</strong>{" "}
                          | {rule.field} label: &quot;{rule.labelText}&quot;
                        </span>
                        <button
                          type="button"
                          onClick={() => learnedRulesStorage.deleteRule(rule.id)}
                          className="text-slate-500 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {filteredRecords.length === 0 ? (
                <div className="border border-slate-200 rounded-md bg-slate-50/70 p-6 text-center text-sm text-slate-500">
                  No saved documents match your current search or date filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRecords.map((rec) => (
                    <RecordCard
                      key={rec.id}
                      record={rec}
                      onUpdate={(updated) =>
                        ocrRecordsStorage.saveRecord(updated)
                      }
                      onDelete={(id) => ocrRecordsStorage.deleteRecord(id)}
                      onOpenReview={(r) => setReviewRecordId(r.id)}
                      onRememberRule={handleRememberRule}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <section className="border border-slate-200 rounded-md bg-slate-50/60 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
                <span>
                  <strong className="font-medium text-slate-800">Extracted fields:</strong>{" "}
                  Party name, Challan No., Gate Pass No., Date, Weight / Bales, and Total Amount.
                </span>
                <span className="text-slate-500 shrink-0">
                  Saved locally after your first scan.
                </span>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
