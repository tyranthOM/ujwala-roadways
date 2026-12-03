"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { parseBaleNumbers } from "@/lib/bales";
import { companyStorage, findCompanyByName } from "@/lib/storage";
import {
  buildLoadingWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import type { DispatchEntry } from "@/types/dispatch";

interface QuotationPreviewProps {
  entry: DispatchEntry;
  onClose: () => void;
}

export function QuotationPreview({ entry, onClose }: QuotationPreviewProps) {
  const companies = useSyncExternalStore(
    (listener) => companyStorage.subscribe(listener),
    () => companyStorage.listCompanies(),
    () => companyStorage.getServerSnapshot()
  );
  const companyProfile = findCompanyByName(companies, entry.company);
  const [customPhone, setCustomPhone] = useState<string | null>(null);
  const [wpError, setWpError] = useState<string | null>(null);

  const effectivePhone = (
    customPhone ??
    companyProfile?.phone ??
    ""
  )
    .replace(/\D/g, "")
    .slice(0, 10);

  const handleSendWhatsApp = () => {
    const message = buildLoadingWhatsAppMessage(entry, companyProfile);
    const url = buildWhatsAppUrl(effectivePhone, message);
    if (!url) {
      setWpError("Enter a 10-digit phone number to send on WhatsApp.");
      return;
    }
    setWpError(null);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const totalBales = entry.parties.reduce((acc, party) => {
    const manual = Number(party.baleCount);
    if (party.baleCount.trim() !== "" && Number.isFinite(manual) && manual > 0) {
      return acc + manual;
    }
    const parsed = parseBaleNumbers(party.baleNumbers).estimatedCount;
    return acc + (parsed ?? 0);
  }, 0);

  return (
    <section
      aria-label="Printable loading summary"
      className="print-only-container bg-white border border-slate-300 rounded-md p-5 sm:p-8 space-y-6"
    >
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Loading Summary
          </h2>
          <p className="text-xs text-slate-500">
            Ready to print or save as PDF
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={effectivePhone}
            placeholder="10-digit WhatsApp no"
            aria-label="WhatsApp recipient 10-digit phone number"
            onChange={(e) => {
              setCustomPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
              setWpError(null);
            }}
            className="min-h-[44px] w-44 px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          />
          <button
            type="button"
            onClick={handleSendWhatsApp}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
          >
            Send on WhatsApp
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors"
          >
            Back to form
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            Print / Save as PDF
          </button>
        </div>
      </div>

      {wpError && (
        <p className="no-print text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {wpError}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="flex items-center gap-4">
          <Image
            src="/logo.png"
            alt="Ujwala Roadways"
            width={466}
            height={164}
            className="h-12 w-auto object-contain"
          />
          <div>
            <p className="text-sm font-semibold text-[#2c3a40]">
              Running Remaining
            </p>
            <p className="text-xs text-slate-500">
              Dispatch and Loading Summary
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Contact:{" "}
              <a
                href="tel:+917715939937"
                className="hover:text-[#2d7a5e] underline underline-offset-2"
              >
                +91 7715939937
              </a>{" "}
              |{" "}
              <a
                href="mailto:ujwalaroadways26@gmail.com"
                className="hover:text-[#2d7a5e] underline underline-offset-2"
              >
                ujwalaroadways26@gmail.com
              </a>
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-1 gap-x-6 gap-y-1 text-sm sm:text-right">
          <div>
            <dt className="inline text-slate-500 mr-1.5">Date:</dt>
            <dd className="inline font-medium text-slate-900 tabular-nums">
              {entry.date || "-"}
            </dd>
          </div>
          <div>
            <dt className="inline text-slate-500 mr-1.5">LR No:</dt>
            <dd className="inline font-medium text-slate-900">
              {entry.lrNo || "-"}
            </dd>
          </div>
          <div>
            <dt className="inline text-slate-500 mr-1.5">Transport:</dt>
            <dd className="inline font-medium text-slate-900">
              {entry.transport || "-"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Company (Sender)
          </p>
          <p className="text-base font-semibold text-slate-900 mt-0.5">
            {entry.company}
          </p>
          {companyProfile && (companyProfile.gstId || companyProfile.phone) && (
            <p className="text-xs text-slate-600 mt-0.5">
              {companyProfile.gstId ? `GST ID: ${companyProfile.gstId}` : ""}
              {companyProfile.gstId && companyProfile.phone ? " | " : ""}
              {companyProfile.phone ? `Phone: ${companyProfile.phone}` : ""}
            </p>
          )}
        </div>
        <div className="text-sm text-slate-700">
          <span className="text-slate-500 mr-1.5">Parties:</span>
          <span className="font-semibold text-slate-900">
            {entry.parties.length}
          </span>
          {totalBales > 0 && (
            <>
              <span className="mx-2.5 text-slate-300">|</span>
              <span className="text-slate-500 mr-1.5">Total Bales:</span>
              <span className="font-semibold text-slate-900">{totalBales}</span>
            </>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-left text-xs uppercase tracking-wider text-slate-600">
              <th className="py-2.5 pr-3 font-semibold">#</th>
              <th className="py-2.5 pr-4 font-semibold">Party Name</th>
              <th className="py-2.5 pr-4 font-semibold">Bill No.</th>
              <th className="py-2.5 pr-4 font-semibold">Bale Count</th>
              <th className="py-2.5 font-semibold">Bale Numbers</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {entry.parties.map((party, idx) => {
              const effectiveCount =
                party.baleCount.trim() ||
                (parseBaleNumbers(party.baleNumbers).estimatedCount !== null
                  ? String(parseBaleNumbers(party.baleNumbers).estimatedCount)
                  : "-");
              const visibleAddOns = party.addOns.filter(
                (a) => a.value.trim() || a.label.trim()
              );

              return (
                <tr key={`${party.billNo}-${idx}`} className="align-top">
                  <td className="py-3 pr-3 text-slate-500 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-slate-900">{party.name}</p>
                    {visibleAddOns.length > 0 && (
                      <ul className="mt-1.5 space-y-0.5 text-xs text-slate-600">
                        {visibleAddOns.map((addon) => (
                          <li key={addon.id}>
                            <span className="font-medium text-slate-700">
                              {addon.label || "Note"}:
                            </span>{" "}
                            {addon.value || "-"}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-medium text-slate-900 tabular-nums">
                    {party.billNo}
                  </td>
                  <td className="py-3 pr-4 text-slate-800 tabular-nums">
                    {effectiveCount}
                  </td>
                  <td className="py-3 text-slate-800">
                    {party.baleNumbers || "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
