"use client";

import Image from "next/image";
import { useState } from "react";
import { buildDraftStatementText } from "@/lib/draft";
import type { DueEntry } from "@/types/due";

interface DraftStatementModalProps {
  entries: DueEntry[];
  periodLabel: string;
  partyFilterLabel?: string;
  onClose: () => void;
}

export function DraftStatementModal({
  entries,
  periodLabel,
  partyFilterLabel,
  onClose,
}: DraftStatementModalProps) {
  const [draftText, setDraftText] = useState(() =>
    buildDraftStatementText({
      entries,
      periodLabel,
      partyFilterLabel,
    })
  );
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  return (
    <section
      aria-label="Editable payment statement draft"
      className="print-only-container bg-white border border-slate-300 rounded-md p-5 sm:p-8 space-y-5"
    >
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Payment Statement Draft
          </h2>
          <p className="text-xs text-slate-500">
            Edit the text below before copying, printing, or saving as PDF
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors"
          >
            Back to dashboard
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
          >
            {copied ? "Copied" : "Copy text"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
          >
            Print
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            Save as PDF
          </button>
        </div>
      </div>

      <div className="no-print">
        <label
          htmlFor="draft-editor"
          className="block text-xs font-medium text-slate-600 mb-2"
        >
          Editable statement
        </label>
        <textarea
          id="draft-editor"
          rows={18}
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          className="w-full p-4 font-mono text-sm leading-relaxed text-slate-900 bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
        />
      </div>

      <div className="hidden print:block space-y-5">
        <div className="flex items-center justify-between border-b border-slate-300 pb-4">
          <Image
            src="/logo.png"
            alt="Ujwala Roadways"
            width={466}
            height={164}
            className="h-12 w-auto object-contain"
          />
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold text-slate-900">
              Ujwala Roadways Transport and Logistics
            </p>
            <p>Contact: 7715939937 | ujwalaroadways26@gmail.com</p>
          </div>
        </div>
        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-900">
          {draftText}
        </pre>
      </div>
    </section>
  );
}
