"use client";

import { useState } from "react";
import type {
  BBox,
  ExtractedField,
  ScannedDocumentRecord,
} from "@/types/ocr";

interface SideBySideReviewProps {
  record: ScannedDocumentRecord;
  onUpdate: (updated: ScannedDocumentRecord) => void;
  onClose: () => void;
}

type ReviewFieldKey =
  | "partyName"
  | "company"
  | "challanNo"
  | "gpNo"
  | "date"
  | "gstin"
  | "vehicleNo"
  | "transport"
  | "baleNumbers"
  | "totalQuantity";

const REVIEW_FIELDS: { key: ReviewFieldKey; label: string }[] = [
  { key: "partyName", label: "Party name" },
  { key: "company", label: "Company (sender)" },
  { key: "challanNo", label: "Challan number" },
  { key: "gpNo", label: "GP number" },
  { key: "date", label: "Date" },
  { key: "totalQuantity", label: "Total quantity" },
  { key: "baleNumbers", label: "Bale numbers" },
  { key: "vehicleNo", label: "Vehicle number" },
  { key: "transport", label: "Transport" },
  { key: "gstin", label: "GSTIN" },
];

export function SideBySideReview({
  record,
  onUpdate,
  onClose,
}: SideBySideReviewProps) {
  const [activeKey, setActiveKey] = useState<ReviewFieldKey | null>("partyName");

  const handleFieldChange = (key: ReviewFieldKey, value: string) => {
    const existing: ExtractedField = record[key];
    onUpdate({
      ...record,
      [key]: {
        ...existing,
        value,
        confidence: value.trim() ? "high" : existing.confidence,
      },
    });
  };

  const boxes: { key: ReviewFieldKey; label: string; bbox: BBox }[] =
    REVIEW_FIELDS.map((f) => ({
      key: f.key,
      label: f.label,
      bbox: record[f.key].bbox,
    })).filter((item): item is { key: ReviewFieldKey; label: string; bbox: BBox } =>
      Boolean(item.bbox)
    );

  return (
    <section
      aria-label="Side-by-side OCR review"
      className="border border-slate-300 rounded-md bg-white p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Side-by-Side Document Review
          </h2>
          <p className="text-xs text-slate-500">
            Click any field on the right to highlight where OCR found it on the
            image.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[42px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
        >
          Done reviewing
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 border border-slate-200 rounded-md bg-slate-50 p-2 overflow-hidden">
          <div className="relative w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={record.imageDataUrl}
              alt="Scanned document review"
              className="w-full h-auto block"
            />
            <svg
              viewBox={`0 0 ${record.imageWidth} ${record.imageHeight}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {boxes.map((item) => {
                const isActive = activeKey === item.key;
                return (
                  <rect
                    key={item.key}
                    x={item.bbox.x0}
                    y={item.bbox.y0}
                    width={Math.max(10, item.bbox.x1 - item.bbox.x0)}
                    height={Math.max(10, item.bbox.y1 - item.bbox.y0)}
                    fill={
                      isActive
                        ? "rgba(45, 122, 94, 0.24)"
                        : "rgba(45, 122, 94, 0.08)"
                    }
                    stroke={isActive ? "#2d7a5e" : "#64748b"}
                    strokeWidth={isActive ? 4 : 2}
                    className="pointer-events-auto cursor-pointer"
                    onClick={() => setActiveKey(item.key)}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          {REVIEW_FIELDS.map(({ key, label }) => {
            const field = record[key];
            const isActive = activeKey === key;
            return (
              <div
                key={key}
                onClick={() => setActiveKey(key)}
                className={`p-3 border rounded-md transition-colors ${
                  isActive
                    ? "border-[#2d7a5e] bg-[#2d7a5e]/5"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor={`review-${key}`}
                    className="text-xs font-medium text-slate-700"
                  >
                    {label}
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {field.bbox ? "Box located" : "No box"} |{" "}
                    {field.confidence}
                  </span>
                </div>
                <input
                  id={`review-${key}`}
                  type="text"
                  value={field.value}
                  onFocus={() => setActiveKey(key)}
                  onChange={(e) => handleFieldChange(key, e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
