import type {
  CompanyPreference,
  LearnedCompanyRule,
  ScannedDocumentRecord,
  TotalChoice,
} from "@/types/ocr";

const RECORDS_KEY = "ujwala_ocr_records_v1";
const RULES_KEY = "ujwala_ocr_learned_rules_v1";
const PREFS_KEY = "ujwala_ocr_company_prefs_v1";

const EMPTY_RECORDS: ScannedDocumentRecord[] = [];
const EMPTY_RULES: LearnedCompanyRule[] = [];
const EMPTY_PREFS: CompanyPreference[] = [];

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function createCachedStore<T>(
  storageKey: string,
  emptyValue: T[],
  validator: (item: unknown) => item is T
) {
  let cachedRaw: string | null = null;
  let cachedParsed: T[] = emptyValue;
  const listeners = new Set<() => void>();

  const read = (): T[] => {
    if (!isBrowser()) return emptyValue;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw === cachedRaw) return cachedParsed;
      cachedRaw = raw;
      if (!raw) {
        cachedParsed = emptyValue;
        return cachedParsed;
      }
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        cachedParsed = emptyValue;
        return cachedParsed;
      }
      cachedParsed = parsed.filter(validator);
      return cachedParsed;
    } catch {
      return emptyValue;
    }
  };

  const write = (items: T[]): void => {
    if (!isBrowser()) return;
    try {
      const serialized = JSON.stringify(items);
      window.localStorage.setItem(storageKey, serialized);
      cachedRaw = serialized;
      cachedParsed = items;
      listeners.forEach((l) => l());
    } catch {
      // Ignore quota errors cleanly
    }
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    if (isBrowser()) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === storageKey) {
          cachedRaw = null;
          listener();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    }
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    list: read,
    write,
    subscribe,
    getServerSnapshot: () => emptyValue,
  };
}

const recordStore = createCachedStore<ScannedDocumentRecord>(
  RECORDS_KEY,
  EMPTY_RECORDS,
  (item): item is ScannedDocumentRecord =>
    typeof item === "object" &&
    item !== null &&
    typeof (item as ScannedDocumentRecord).id === "string"
);

const ruleStore = createCachedStore<LearnedCompanyRule>(
  RULES_KEY,
  EMPTY_RULES,
  (item): item is LearnedCompanyRule =>
    typeof item === "object" &&
    item !== null &&
    typeof (item as LearnedCompanyRule).id === "string" &&
    typeof (item as LearnedCompanyRule).labelText === "string"
);

const prefStore = createCachedStore<CompanyPreference>(
  PREFS_KEY,
  EMPTY_PREFS,
  (item): item is CompanyPreference =>
    typeof item === "object" &&
    item !== null &&
    typeof (item as CompanyPreference).companyKey === "string"
);

export const ocrRecordsStorage = {
  listRecords: () => recordStore.list(),
  saveRecord: (record: ScannedDocumentRecord): ScannedDocumentRecord[] => {
    const existing = recordStore.list();
    const updated = [
      record,
      ...existing.filter((item) => item.id !== record.id),
    ];
    recordStore.write(updated);
    return updated;
  },
  deleteRecord: (id: string): ScannedDocumentRecord[] => {
    const updated = recordStore.list().filter((item) => item.id !== id);
    recordStore.write(updated);
    return updated;
  },
  subscribe: recordStore.subscribe,
  getServerSnapshot: recordStore.getServerSnapshot,
};

export const learnedRulesStorage = {
  listRules: () => ruleStore.list(),
  addRule: (rule: LearnedCompanyRule): LearnedCompanyRule[] => {
    const existing = ruleStore.list();
    const duplicate = existing.some(
      (r) =>
        r.field === rule.field &&
        r.companyPattern.toLowerCase() === rule.companyPattern.toLowerCase() &&
        r.labelText.toLowerCase() === rule.labelText.toLowerCase()
    );
    if (duplicate) return existing;
    const updated = [rule, ...existing];
    ruleStore.write(updated);
    return updated;
  },
  deleteRule: (id: string): LearnedCompanyRule[] => {
    const updated = ruleStore.list().filter((r) => r.id !== id);
    ruleStore.write(updated);
    return updated;
  },
  subscribe: ruleStore.subscribe,
  getServerSnapshot: ruleStore.getServerSnapshot,
};

export const companyPrefStorage = {
  getPreferredTotalKey: (companyName: string): TotalChoice | undefined => {
    const key = companyName.trim().toLowerCase();
    if (!key) return undefined;
    return prefStore
      .list()
      .find((p) => p.companyKey === key)?.preferredTotalKey;
  },
  setPreferredTotalKey: (
    companyName: string,
    preferredTotalKey: TotalChoice
  ): void => {
    const key = companyName.trim().toLowerCase();
    if (!key) return;
    const existing = prefStore.list().filter((p) => p.companyKey !== key);
    prefStore.write([{ companyKey: key, preferredTotalKey }, ...existing]);
  },
};

function csvEscape(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportRecordsToCsv(records: ScannedDocumentRecord[]): string {
  const headers = [
    "Date",
    "Company (Sender)",
    "Party Name",
    "Challan No",
    "GP No",
    "Total Key",
    "Total Quantity",
    "Bale Numbers",
    "Verified",
    "GSTIN",
    "Vehicle No",
  ];
  const rows = records.map((rec) => [
    csvEscape(rec.date.value),
    csvEscape(rec.company.value),
    csvEscape(rec.partyName.value),
    csvEscape(rec.challanNo.value),
    csvEscape(rec.gpNo.value),
    csvEscape(rec.selectedTotalKey),
    csvEscape(rec.totalQuantity.value),
    csvEscape(rec.baleNumbers.value),
    csvEscape(rec.crossCheck.verified ? "Verified" : "Review"),
    csvEscape(rec.gstin.value),
    csvEscape(rec.vehicleNo.value),
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
