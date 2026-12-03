"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { companyStorage, partyProfileStorage } from "@/lib/storage";
import type {
  CompanyProfile,
  PartyProfile,
  ProfileKind,
} from "@/types/company";
import { EntityProfileModal } from "./EntityProfileModal";

type FilterTab = "all" | "company" | "party";

interface CombinedProfileItem {
  kind: ProfileKind;
  profile: CompanyProfile | PartyProfile;
}

export function ProfilesManager() {
  const companies = useSyncExternalStore(
    (listener) => companyStorage.subscribe(listener),
    () => companyStorage.listCompanies(),
    () => companyStorage.getServerSnapshot()
  );

  const parties = useSyncExternalStore(
    (listener) => partyProfileStorage.subscribe(listener),
    () => partyProfileStorage.listParties(),
    () => partyProfileStorage.getServerSnapshot()
  );

  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [modalState, setModalState] = useState<{
    open: boolean;
    kind: ProfileKind;
    profile: CompanyProfile | PartyProfile | null;
  }>({ open: false, kind: "company", profile: null });

  const items: CombinedProfileItem[] = [
    ...(filterTab === "all" || filterTab === "company"
      ? companies.map((p) => ({ kind: "company" as const, profile: p }))
      : []),
    ...(filterTab === "all" || filterTab === "party"
      ? parties.map((p) => ({ kind: "party" as const, profile: p }))
      : []),
  ].sort((a, b) => a.profile.name.localeCompare(b.profile.name));

  const handleSave = (
    kind: ProfileKind,
    profile: CompanyProfile | PartyProfile
  ) => {
    if (kind === "company") {
      companyStorage.saveCompany(profile);
    } else {
      partyProfileStorage.saveParty(profile);
    }
    setModalState({ open: false, kind: "company", profile: null });
  };

  const handleDelete = (kind: ProfileKind, id: string) => {
    if (kind === "company") {
      companyStorage.deleteCompany(id);
    } else {
      partyProfileStorage.deleteParty(id);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Profiles</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Create and edit profiles for all companies and parties (name, GST
            ID, phone number, and address).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors inline-flex items-center"
          >
            Back to Loading
          </Link>
          <button
            type="button"
            onClick={() =>
              setModalState({ open: true, kind: "party", profile: null })
            }
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
          >
            Add party
          </button>
          <button
            type="button"
            onClick={() =>
              setModalState({ open: true, kind: "company", profile: null })
            }
            className="min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            Add company
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: `All (${companies.length + parties.length})` },
            { key: "company", label: `Companies (${companies.length})` },
            { key: "party", label: `Parties (${parties.length})` },
          ] as { key: FilterTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterTab(tab.key)}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold border rounded-md transition-colors ${
              filterTab === tab.key
                ? "bg-[#2d7a5e] text-white border-[#2d7a5e]"
                : "bg-white text-slate-700 border-slate-300 hover:border-[#2d7a5e]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="border border-slate-200 rounded-md bg-white p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No profiles created in this view yet.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setModalState({ open: true, kind: "company", profile: null })
              }
              className="min-h-[42px] px-4 py-2 text-sm font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
            >
              Add company profile
            </button>
            <button
              type="button"
              onClick={() =>
                setModalState({ open: true, kind: "party", profile: null })
              }
              className="min-h-[42px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
            >
              Add party profile
            </button>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map(({ kind, profile }) => {
            const digits = profile.phone.replace(/\D/g, "").slice(-10);
            return (
              <li
                key={`${kind}-${profile.id}`}
                className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {profile.name}
                    </h3>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-medium border rounded shrink-0 ${
                        kind === "company"
                          ? "text-[#2d7a5e] bg-[#2d7a5e]/10 border-[#2d7a5e]/20"
                          : "text-slate-700 bg-slate-100 border-slate-200"
                      }`}
                    >
                      {kind === "company" ? "Company" : "Party"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-mono">
                    GST ID: {profile.gstId || "Not set"}
                  </p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    Phone:{" "}
                    {digits ? (
                      <a
                        href={`tel:+91${digits}`}
                        className="text-slate-800 hover:text-[#2d7a5e] underline underline-offset-2"
                      >
                        +91 {digits}
                      </a>
                    ) : (
                      "Not set"
                    )}
                  </p>
                  {profile.address && (
                    <p className="text-xs text-slate-500">
                      Address: {profile.address}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      setModalState({ open: true, kind, profile })
                    }
                    className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(kind, profile.id)}
                    className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 bg-white border border-slate-200 hover:border-red-300 rounded-md transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {modalState.open && (
        <EntityProfileModal
          initialKind={modalState.kind}
          allowKindSwitch
          initialProfile={modalState.profile}
          onSave={handleSave}
          onClose={() =>
            setModalState({ open: false, kind: "company", profile: null })
          }
        />
      )}
    </div>
  );
}
