"use client";

import { useState } from "react";
import type { CompanyProfile } from "@/types/company";

interface CompanyProfileModalProps {
  initialProfile: CompanyProfile | null;
  initialName?: string;
  onSave: (profile: CompanyProfile) => void;
  onClose: () => void;
}

function makeCompanyId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `comp-${crypto.randomUUID()}`;
  }
  return `comp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function CompanyProfileModal({
  initialProfile,
  initialName = "",
  onSave,
  onClose,
}: CompanyProfileModalProps) {
  const [name, setName] = useState(initialProfile?.name ?? initialName);
  const [gstId, setGstId] = useState(initialProfile?.gstId ?? "");
  const [phone, setPhone] = useState(initialProfile?.phone ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Company name is required.");
      return;
    }

    const cleanGst = gstId.trim().toUpperCase();
    if (cleanGst && cleanGst.length !== 15) {
      setError("GST ID must be 15 characters (or leave blank if unregistered).");
      return;
    }

    onSave({
      id: initialProfile?.id ?? makeCompanyId(),
      name: name.trim(),
      gstId: cleanGst,
      phone: phone.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={initialProfile ? "Edit company profile" : "Add company profile"}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-md bg-white border border-slate-200 rounded-md shadow-lg p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {initialProfile ? "Edit company profile" : "Add company profile"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-300 rounded-md transition-colors"
          >
            Close
          </button>
        </div>

        <div>
          <label
            htmlFor="company-profile-name"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Company name<span className="text-red-600 ml-1">*</span>
          </label>
          <input
            id="company-profile-name"
            type="text"
            value={name}
            placeholder="e.g. Mahesh Textiles"
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          />
        </div>

        <div>
          <label
            htmlFor="company-profile-gst"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            GST ID
          </label>
          <input
            id="company-profile-gst"
            type="text"
            value={gstId}
            maxLength={15}
            placeholder="15-character GSTIN (e.g. 27AAACM1234F1Z5)"
            onChange={(e) => setGstId(e.target.value.toUpperCase())}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm font-mono uppercase bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          />
        </div>

        <div>
          <label
            htmlFor="company-profile-phone"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Phone number
          </label>
          <input
            id="company-profile-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            placeholder="e.g. 9820012345"
            onChange={(e) => setPhone(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
          />
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            {initialProfile ? "Save changes" : "Save company"}
          </button>
        </div>
      </form>
    </div>
  );
}
