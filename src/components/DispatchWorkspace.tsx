"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { getTodayDDMM } from "@/lib/date";
import {
  collectUniqueValues,
  companyStorage,
  dispatchStorage,
  findCompanyByName,
  partyProfileStorage,
} from "@/lib/storage";
import {
  sanitizeEntryForSave,
  validateDispatchForm,
  type ValidationErrors,
} from "@/lib/validation";
import type {
  CompanyProfile,
  PartyProfile,
  ProfileKind,
} from "@/types/company";
import type {
  DispatchEntry,
  DispatchFormState,
  PartyDraft,
} from "@/types/dispatch";
import { AutocompleteInput } from "./AutocompleteInput";
import { DatePickerDDMM } from "./DatePickerDDMM";
import { EntityProfileModal } from "./EntityProfileModal";
import { PartyRow } from "./PartyRow";
import { QuotationPreview } from "./QuotationPreview";
import { SavedEntriesList } from "./SavedEntriesList";

let idCounter = 0;
function createUniqueId(): string {
  idCounter += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${idCounter}`;
}

function createEmptyParty(): PartyDraft {
  return {
    rowId: createUniqueId(),
    name: "",
    billNo: "",
    baleCount: "",
    baleNumbers: "",
    addOns: [],
  };
}

function createEmptyForm(dateStr: string): DispatchFormState {
  return {
    id: null,
    company: "",
    parties: [createEmptyParty()],
    transport: "",
    lrNo: "",
    date: dateStr,
  };
}

const emptySubscribe = () => () => {};

export function DispatchWorkspace() {
  const [form, setForm] = useState<DispatchFormState>(() =>
    createEmptyForm("")
  );
  const [errors, setErrors] = useState<ValidationErrors>({ parties: {} });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [quotationEntry, setQuotationEntry] = useState<DispatchEntry | null>(
    null
  );
  const [profileModalState, setProfileModalState] = useState<{
    open: boolean;
    kind: ProfileKind;
    profile: CompanyProfile | PartyProfile | null;
    prefillName?: string;
  }>({ open: false, kind: "company", profile: null });

  const entries = useSyncExternalStore(
    (listener) => dispatchStorage.subscribe(listener),
    () => dispatchStorage.listEntries(),
    () => dispatchStorage.getServerSnapshot()
  );

  const companies = useSyncExternalStore(
    (listener) => companyStorage.subscribe(listener),
    () => companyStorage.listCompanies(),
    () => companyStorage.getServerSnapshot()
  );

  const partyProfiles = useSyncExternalStore(
    (listener) => partyProfileStorage.subscribe(listener),
    () => partyProfileStorage.listParties(),
    () => partyProfileStorage.getServerSnapshot()
  );

  const todayDDMM = useSyncExternalStore(
    emptySubscribe,
    () => getTodayDDMM(),
    () => ""
  );

  const companySuggestions = useMemo(
    () =>
      collectUniqueValues([
        ...companies.map((c) => c.name),
        ...entries.map((entry) => entry.company),
      ]),
    [companies, entries]
  );

  const partySuggestions = useMemo(
    () =>
      collectUniqueValues([
        ...partyProfiles.map((p) => p.name),
        ...entries.flatMap((entry) => entry.parties.map((p) => p.name)),
      ]),
    [partyProfiles, entries]
  );

  const matchedCompanyProfile = useMemo(
    () => findCompanyByName(companies, form.company),
    [companies, form.company]
  );

  const transportSuggestions = useMemo(
    () => collectUniqueValues(entries.map((entry) => entry.transport)),
    [entries]
  );

  const effectiveDate = form.date || todayDDMM;

  const handleAddParty = () => {
    setForm((prev) => ({
      ...prev,
      parties: [createEmptyParty(), ...prev.parties],
    }));
    setErrors({ parties: {} });
  };

  const handleRemoveParty = (rowId: string) => {
    setForm((prev) => {
      if (prev.parties.length <= 1) return prev;
      return {
        ...prev,
        parties: prev.parties.filter((p) => p.rowId !== rowId),
      };
    });
    setErrors({ parties: {} });
  };

  const handlePartyChange = (rowId: string, updated: PartyDraft) => {
    setForm((prev) => ({
      ...prev,
      parties: prev.parties.map((p) => (p.rowId === rowId ? updated : p)),
    }));
  };

  const handleClear = () => {
    setForm(createEmptyForm(getTodayDDMM()));
    setErrors({ parties: {} });
    setStatusMessage(null);
  };

  const handleSave = () => {
    const result = validateDispatchForm(form);
    if (!result.isValid) {
      setErrors(result.errors);
      setStatusMessage(null);
      return;
    }

    const entry = sanitizeEntryForSave(
      { ...form, date: effectiveDate },
      createUniqueId
    );
    dispatchStorage.saveEntry(entry);
    setForm((prev) => ({ ...prev, id: entry.id, date: effectiveDate }));
    setErrors({ parties: {} });
    setStatusMessage("Entry saved.");
  };

  const handleGenerateQuotation = () => {
    const result = validateDispatchForm(form);
    if (!result.isValid) {
      setErrors(result.errors);
      setStatusMessage(null);
      return;
    }

    const previewEntry = sanitizeEntryForSave(
      { ...form, date: effectiveDate },
      createUniqueId
    );
    setErrors({ parties: {} });
    setQuotationEntry(previewEntry);
  };

  const handleLoadEntry = (entry: DispatchEntry) => {
    setForm({
      id: entry.id,
      company: entry.company,
      parties:
        entry.parties.length > 0
          ? entry.parties.map((p) => ({
              rowId: createUniqueId(),
              name: p.name,
              billNo: p.billNo,
              baleCount: p.baleCount,
              baleNumbers: p.baleNumbers,
              addOns: p.addOns.map((a) => ({ ...a })),
            }))
          : [createEmptyParty()],
      transport: entry.transport,
      lrNo: entry.lrNo,
      date: entry.date || getTodayDDMM(),
    });
    setErrors({ parties: {} });
    setStatusMessage("Loaded entry for editing.");
    setQuotationEntry(null);
  };

  const handleDeleteEntry = (id: string) => {
    dispatchStorage.deleteEntry(id);
    if (form.id === id) {
      setForm((prev) => ({ ...prev, id: null }));
    }
    if (quotationEntry?.id === id) {
      setQuotationEntry(null);
    }
  };

  if (quotationEntry) {
    return (
      <QuotationPreview
        entry={quotationEntry}
        onClose={() => setQuotationEntry(null)}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        noValidate
        className="lg:col-span-7 space-y-6"
      >
        <section className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              1. Company
            </h2>
            <div className="flex items-center gap-3">
              {companies.length + partyProfiles.length > 0 && (
                <Link
                  href="/profile"
                  className="text-xs font-medium text-slate-600 hover:text-[#2d7a5e] transition-colors"
                >
                  All profiles ({companies.length + partyProfiles.length})
                </Link>
              )}
              <button
                type="button"
                onClick={() =>
                  setProfileModalState({
                    open: true,
                    kind: "company",
                    profile: null,
                    prefillName: matchedCompanyProfile ? "" : form.company.trim(),
                  })
                }
                className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
              >
                Add company
              </button>
            </div>
          </div>

          <AutocompleteInput
            label="Company name"
            value={form.company}
            onChange={(nextValue) =>
              setForm((prev) => ({ ...prev, company: nextValue }))
            }
            suggestions={companySuggestions}
            placeholder="Sender company name"
            required
            error={errors.company}
          />

          {matchedCompanyProfile ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                <span>
                  GST ID:{" "}
                  <strong className="font-mono text-slate-800">
                    {matchedCompanyProfile.gstId || "Not set"}
                  </strong>
                </span>
                <span>
                  Phone:{" "}
                  <strong className="tabular-nums text-slate-800">
                    {matchedCompanyProfile.phone || "Not set"}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setProfileModalState({
                    open: true,
                    kind: "company",
                    profile: matchedCompanyProfile,
                  })
                }
                className="font-semibold text-[#2d7a5e] hover:underline"
              >
                Edit profile
              </button>
            </div>
          ) : (
            form.company.trim().length > 0 && (
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>No saved GST ID or phone for this company yet.</span>
                <button
                  type="button"
                  onClick={() =>
                    setProfileModalState({
                      open: true,
                      kind: "company",
                      profile: null,
                      prefillName: form.company.trim(),
                    })
                  }
                  className="font-semibold text-[#2d7a5e] hover:underline"
                >
                  Save as company profile
                </button>
              </div>
            )
          )}
        </section>

        <section className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              2. Parties
            </h2>
            <button
              type="button"
              onClick={handleAddParty}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
            >
              Add party
            </button>
          </div>

          {errors.partiesGeneral && (
            <p className="text-xs text-red-600">{errors.partiesGeneral}</p>
          )}

          <div className="space-y-4">
            {form.parties.map((party, index) => (
              <PartyRow
                key={party.rowId}
                displayNumber={form.parties.length - index}
                party={party}
                partySuggestions={partySuggestions}
                canRemove={form.parties.length > 1}
                error={errors.parties[index]}
                onChange={(updated) => handlePartyChange(party.rowId, updated)}
                onRemove={() => handleRemoveParty(party.rowId)}
                createId={createUniqueId}
              />
            ))}
          </div>
        </section>

        <section className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              3. Dispatch details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <AutocompleteInput
              label="Transport"
              value={form.transport}
              onChange={(nextValue) =>
                setForm((prev) => ({ ...prev, transport: nextValue }))
              }
              suggestions={transportSuggestions}
              placeholder="e.g. Bhiwandi"
            />

            <div>
              <label
                htmlFor="lr-number"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                LR number
              </label>
              <input
                id="lr-number"
                type="text"
                value={form.lrNo}
                placeholder="LR number"
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, lrNo: e.target.value }))
                }
                className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 hover:border-slate-400 rounded-md text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <DatePickerDDMM
              label="Date"
              value={effectiveDate}
              onChange={(nextDate) =>
                setForm((prev) => ({ ...prev, date: nextDate }))
              }
            />
          </div>
        </section>

        {statusMessage && (
          <p
            role="status"
            className="text-sm font-medium text-[#2d7a5e] bg-[#2d7a5e]/5 border border-[#2d7a5e]/20 rounded-md px-3.5 py-2.5"
          >
            {statusMessage}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            className="min-h-[46px] px-5 py-2.5 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            Save entry
          </button>

          <button
            type="button"
            onClick={handleGenerateQuotation}
            className="min-h-[46px] px-5 py-2.5 text-sm font-semibold text-[#2c3a40] bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
          >
            Generate loading
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="min-h-[46px] px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-md transition-colors sm:ml-auto"
          >
            Clear form
          </button>
        </div>
      </form>

      <div className="lg:col-span-5">
        <SavedEntriesList
          entries={entries}
          activeId={form.id}
          onSelect={handleLoadEntry}
          onQuotation={(entry) => setQuotationEntry(entry)}
          onDelete={handleDeleteEntry}
        />
      </div>

      {profileModalState.open && (
        <EntityProfileModal
          initialKind={profileModalState.kind}
          initialProfile={profileModalState.profile}
          initialName={profileModalState.prefillName}
          onSave={(kind, profile) => {
            if (kind === "company") {
              companyStorage.saveCompany(profile);
              setForm((prev) => ({ ...prev, company: profile.name }));
            } else {
              partyProfileStorage.saveParty(profile);
            }
            setProfileModalState({
              open: false,
              kind: "company",
              profile: null,
            });
          }}
          onClose={() =>
            setProfileModalState({
              open: false,
              kind: "company",
              profile: null,
            })
          }
        />
      )}
    </div>
  );
}
