"use client";

import { useState } from "react";
import { pickPreferredTotal } from "@/lib/extractor";
import { companyPrefStorage } from "@/lib/ocrStorage";
import type {
  ConfidenceLevel,
  ExtractedField,
  LearnableFieldKey,
  ScannedDocumentRecord,
  TotalChoice,
} from "@/types/ocr";

interface RecordCardProps {
  record: ScannedDocumentRecord;
  onUpdate: (updated: ScannedDocumentRecord) => void;
  onDelete: (id: string) => void;
  onOpenReview: (record: ScannedDocumentRecord) => void;
  onRememberRule: (
    companyPattern: string,
    field: LearnableFieldKey,
    labelText: string
  ) => void;
}

function confidenceBadge(level: ConfidenceLevel): string {
  switch (level) {
    case "high":
      return "text-[#2d7a5e] bg-[#2d7a5e]/10 border-[#2d7a5e]/20";
    case "medium":
      return "text-slate-700 bg-slate-100 border-slate-300";
    case "low":
      return "text-amber-800 bg-amber-50 border-amber-300";
  }
}

function fieldBoxBorder(level: ConfidenceLevel): string {
  return level === "low"
    ? "border-amber-400 bg-amber-50/30"
    : "border-slate-300 bg-white";
}

const TOTAL_LABELS: Record<TotalChoice, string> = {
  bales: "Bales",
  pcs: "Pcs",
  meters: "Meters",
  kg: "Kg",
};

export function RecordCard({
  record,
  onUpdate,
  onDelete,
  onOpenReview,
  onRememberRule,
}: RecordCardProps) {
  const [showRows, setShowRows] = useState(false);
  const [showRawOcr, setShowRawOcr] = useState(false);
  const [showLearnBox, setShowLearnBox] = useState(false);
  const [learnField, setLearnField] = useState<LearnableFieldKey>("partyName");
  const [learnLabel, setLearnLabel] = useState("");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const updateField = (
    key:
      | "partyName"
      | "challanNo"
      | "gpNo"
      | "company"
      | "date"
      | "baleNumbers"
      | "totalQuantity"
      | "vehicleNo"
      | "transport",
    nextVal: string
  ) => {
    const existing: ExtractedField = record[key];
    const updated: ScannedDocumentRecord = {
      ...record,
      [key]: {
        ...existing,
        value: nextVal,
        confidence: nextVal.trim() ? "high" : existing.confidence,
      },
    };
    onUpdate(updated);
  };

  const handleSelectTotalKey = (key: TotalChoice) => {
    if (record.company.value.trim()) {
      companyPrefStorage.setPreferredTotalKey(record.company.value, key);
    }
    const picked = pickPreferredTotal(record.printedTotals, record.rows, key);
    onUpdate({
      ...record,
      selectedTotalKey: picked.selectedKey,
      totalQuantity: {
        ...record.totalQuantity,
        value: picked.displayValue,
      },
    });
  };

  const handleSaveNotice = () => {
    onUpdate(record);
    setSavedNotice("Saved");
    setTimeout(() => setSavedNotice(null), 1500);
  };

  const availableTotals = (
    Object.entries(record.printedTotals) as [TotalChoice, number | undefined][]
  ).filter(([, val]) => val !== undefined && val > 0);

  return (
    <article className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <button
          type="button"
          onClick={() => onOpenReview(record)}
          title="Open side-by-side review"
          className="shrink-0 w-full md:w-36 h-44 border border-slate-200 rounded-md overflow-hidden bg-slate-50 hover:border-[#2d7a5e] transition-colors focus:outline-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={record.imageDataUrl}
            alt={`Scan for ${record.partyName.value || "document"}`}
            className="w-full h-full object-contain"
          />
        </button>

        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 text-xs font-medium border rounded ${
                  record.crossCheck.verified
                    ? "text-[#2d7a5e] bg-[#2d7a5e]/10 border-[#2d7a5e]/20"
                    : "text-amber-800 bg-amber-50 border-amber-300"
                }`}
              >
                {record.crossCheck.verified
                  ? "Verified"
                  : "Needs review"}
              </span>
              <span className="text-xs text-slate-500">
                Rotated {record.rotationDeg} deg
              </span>
              {record.gstin.value && (
                <span className="text-xs text-slate-600 font-mono">
                  GSTIN: {record.gstin.value}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenReview(record)}
                className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
              >
                Side-by-side review
              </button>
              <button
                type="button"
                onClick={handleSaveNotice}
                className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
              >
                {savedNotice ?? "Save"}
              </button>
              <button
                type="button"
                onClick={() => onDelete(record.id)}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 bg-white border border-slate-200 hover:border-red-300 rounded-md transition-colors"
              >
                Delete
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-medium text-slate-600">
                  Party name
                </label>
                <span
                  className={`px-1.5 py-0.5 text-[10px] border rounded ${confidenceBadge(
                    record.partyName.confidence
                  )}`}
                >
                  {record.partyName.confidence}
                </span>
              </div>
              <input
                type="text"
                value={record.partyName.value}
                placeholder="Party name"
                onChange={(e) => updateField("partyName", e.target.value)}
                className={`w-full min-h-[42px] px-3 py-2 text-sm font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${fieldBoxBorder(
                  record.partyName.confidence
                )}`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-medium text-slate-600">
                  Challan number
                </label>
                <span
                  className={`px-1.5 py-0.5 text-[10px] border rounded ${confidenceBadge(
                    record.challanNo.confidence
                  )}`}
                >
                  {record.challanNo.confidence}
                </span>
              </div>
              <input
                type="text"
                value={record.challanNo.value}
                placeholder="Challan no"
                onChange={(e) => updateField("challanNo", e.target.value)}
                className={`w-full min-h-[42px] px-3 py-2 text-sm font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${fieldBoxBorder(
                  record.challanNo.confidence
                )}`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-medium text-slate-600">
                  Total quantity ({TOTAL_LABELS[record.selectedTotalKey]})
                </label>
                <span
                  className={`px-1.5 py-0.5 text-[10px] border rounded ${confidenceBadge(
                    record.totalQuantity.confidence
                  )}`}
                >
                  {record.totalQuantity.confidence}
                </span>
              </div>
              <input
                type="text"
                value={record.totalQuantity.value}
                placeholder="Total"
                onChange={(e) => updateField("totalQuantity", e.target.value)}
                className={`w-full min-h-[42px] px-3 py-2 text-sm font-semibold border rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${fieldBoxBorder(
                  record.totalQuantity.confidence
                )}`}
              />
            </div>
          </div>

          {availableTotals.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500">Detected totals:</span>
              {availableTotals.map(([key, val]) => {
                const active = record.selectedTotalKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectTotalKey(key)}
                    className={`min-h-[30px] px-2.5 py-1 border rounded-md transition-colors tabular-nums ${
                      active
                        ? "bg-[#2d7a5e] text-white border-[#2d7a5e] font-semibold"
                        : "bg-white text-slate-700 border-slate-300 hover:border-[#2d7a5e]"
                    }`}
                  >
                    {TOTAL_LABELS[key]}: {val}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-medium text-slate-600">
                  GP number (optional)
                </label>
                <span
                  className={`px-1.5 py-0.5 text-[10px] border rounded ${confidenceBadge(
                    record.gpNo.confidence
                  )}`}
                >
                  {record.gpNo.confidence}
                </span>
              </div>
              <input
                type="text"
                value={record.gpNo.value}
                placeholder="If present"
                onChange={(e) => updateField("gpNo", e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-medium text-slate-600">
                  Company (sender)
                </label>
                <span
                  className={`px-1.5 py-0.5 text-[10px] border rounded ${confidenceBadge(
                    record.company.confidence
                  )}`}
                >
                  {record.company.confidence}
                </span>
              </div>
              <input
                type="text"
                value={record.company.value}
                placeholder="Sender company"
                onChange={(e) => updateField("company", e.target.value)}
                className={`w-full min-h-[40px] px-3 py-1.5 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${fieldBoxBorder(
                  record.company.confidence
                )}`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-medium text-slate-600">
                  Date
                </label>
                <span
                  className={`px-1.5 py-0.5 text-[10px] border rounded ${confidenceBadge(
                    record.date.confidence
                  )}`}
                >
                  {record.date.confidence}
                </span>
              </div>
              <input
                type="text"
                value={record.date.value}
                placeholder="DD/MM/YYYY"
                onChange={(e) => updateField("date", e.target.value)}
                className={`w-full min-h-[40px] px-3 py-1.5 text-sm border rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${fieldBoxBorder(
                  record.date.confidence
                )}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bale numbers
              </label>
              <input
                type="text"
                value={record.baleNumbers.value}
                placeholder="Extracted bale numbers"
                onChange={(e) => updateField("baleNumbers", e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Vehicle / Transport
              </label>
              <input
                type="text"
                value={
                  [record.vehicleNo.value, record.transport.value]
                    .filter(Boolean)
                    .join(" | ") || ""
                }
                placeholder="Vehicle or transport"
                onChange={(e) => updateField("transport", e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>
          </div>

          {!record.crossCheck.verified &&
            record.crossCheck.failureReasons.length > 0 && (
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 space-y-0.5">
                {record.crossCheck.failureReasons.map((reason, idx) => (
                  <p key={idx}>{reason}</p>
                ))}
              </div>
            )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowRows((v) => !v)}
              aria-expanded={showRows}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-md transition-colors"
            >
              {showRows
                ? `Hide quantities (${record.rows.length} bales)`
                : `Individual quantities (${record.rows.length} bales)`}
            </button>

            <button
              type="button"
              onClick={() => setShowLearnBox((v) => !v)}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#2d7a5e] rounded-md transition-colors"
            >
              Remember this layout
            </button>

            <button
              type="button"
              onClick={() => setShowRawOcr((v) => !v)}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:border-slate-300 rounded-md transition-colors"
            >
              {showRawOcr ? "Hide OCR text" : "Original OCR text"}
            </button>
          </div>

          {showLearnBox && (
            <div className="border border-slate-200 bg-slate-50 rounded-md p-3 space-y-2.5">
              <p className="text-xs text-slate-600">
                Save the label text printed next to a value on{" "}
                <strong>{record.company.value || "this company"}</strong>{" "}
                challans so future scans match it automatically.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <select
                  value={learnField}
                  onChange={(e) =>
                    setLearnField(e.target.value as LearnableFieldKey)
                  }
                  className="sm:col-span-4 min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="partyName">Party name</option>
                  <option value="challanNo">Challan number</option>
                  <option value="gpNo">GP number</option>
                  <option value="date">Date</option>
                  <option value="transport">Transport</option>
                </select>
                <input
                  type="text"
                  value={learnLabel}
                  placeholder="Exact label on paper (e.g. Consignee Name)"
                  onChange={(e) => setLearnLabel(e.target.value)}
                  className="sm:col-span-6 min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!learnLabel.trim()) return;
                    onRememberRule(
                      record.company.value.trim(),
                      learnField,
                      learnLabel.trim()
                    );
                    setLearnLabel("");
                    setShowLearnBox(false);
                  }}
                  className="sm:col-span-2 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
                >
                  Save rule
                </button>
              </div>
            </div>
          )}

          {showRows && (
            <div className="border border-slate-200 rounded-md p-3 bg-slate-50/70 space-y-2">
              {record.rows.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No table rows detected automatically.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 text-xs">
                  {record.rows.map((row, idx) => {
                    const parts: string[] = [];
                    if (row.pcs !== undefined) parts.push(`${row.pcs} Pcs`);
                    if (row.meters !== undefined)
                      parts.push(`${row.meters} Mtrs`);
                    if (row.kg !== undefined) parts.push(`${row.kg} Kg`);
                    return (
                      <li
                        key={`${row.baleNo}-${idx}`}
                        className="py-1.5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <span className="font-medium text-slate-900">
                          Bale {row.baleNo || idx + 1}
                          {row.lotNo ? ` (Lot ${row.lotNo})` : ""}
                        </span>
                        <span className="text-slate-700 tabular-nums">
                          {parts.join(" | ") || "-"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="pt-2 border-t border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-600">
                  Rows: {record.crossCheck.rowCountActual}
                  {record.crossCheck.rowCountExpected !== undefined
                    ? ` / Printed: ${record.crossCheck.rowCountExpected}`
                    : ""}
                </span>
                <span
                  className={
                    record.crossCheck.verified
                      ? "font-semibold text-[#2d7a5e]"
                      : "font-semibold text-amber-800"
                  }
                >
                  {record.crossCheck.verified
                    ? "Row count and column sums match"
                    : "Check mismatch"}
                </span>
              </div>
            </div>
          )}

          {showRawOcr && (
            <pre className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-700 whitespace-pre-wrap max-h-56 overflow-y-auto">
              {record.rawOcrText}
            </pre>
          )}
        </div>
      </div>
    </article>
  );
}
