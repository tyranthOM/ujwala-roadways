"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { companyStorage } from "@/lib/storage";
import type { CompanyProfile } from "@/types/company";
import { CompanyProfileModal } from "./CompanyProfileModal";

export function CompaniesManager() {
  const companies = useSyncExternalStore(
    (listener) => companyStorage.subscribe(listener),
    () => companyStorage.listCompanies(),
    () => companyStorage.getServerSnapshot()
  );

  const [modalProfile, setModalProfile] = useState<
    CompanyProfile | null | undefined
  >(undefined);

  const handleSave = (profile: CompanyProfile) => {
    companyStorage.saveCompany(profile);
    setModalProfile(undefined);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Company Profiles
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Save sender company details (name, GST ID, phone number). Every
            profile remains editable.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors inline-flex items-center"
          >
            Back to Loading
          </Link>
          <button
            type="button"
            onClick={() => setModalProfile(null)}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            Add company
          </button>
        </div>
      </div>

      {companies.length === 0 ? (
        <div className="border border-slate-200 rounded-md bg-white p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No company profiles created yet.
          </p>
          <button
            type="button"
            onClick={() => setModalProfile(null)}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
          >
            Create your first company profile
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {companies.map((company) => (
            <li
              key={company.id}
              className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-slate-900">
                  {company.name}
                </h3>
                <p className="text-xs text-slate-600 font-mono">
                  GST ID: {company.gstId || "Not set"}
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  Phone:{" "}
                  {company.phone ? (
                    <a
                      href={`tel:+91${company.phone.replace(/\D/g, "").slice(-10)}`}
                      className="text-slate-800 hover:text-[#2d7a5e] underline underline-offset-2"
                    >
                      +91 {company.phone.replace(/\D/g, "").slice(-10)}
                    </a>
                  ) : (
                    "Not set"
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalProfile(company)}
                  className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => companyStorage.deleteCompany(company.id)}
                  className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 bg-white border border-slate-200 hover:border-red-300 rounded-md transition-colors"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modalProfile !== undefined && (
        <CompanyProfileModal
          initialProfile={modalProfile}
          onSave={handleSave}
          onClose={() => setModalProfile(undefined)}
        />
      )}
    </div>
  );
}
