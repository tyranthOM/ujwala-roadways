import type { CompanyProfile, PartyProfile } from "@/types/company";
import type { DispatchEntry } from "@/types/dispatch";
import type { CalibrationSettings, InvoiceRecord } from "@/types/invoice";

export interface DispatchStorage {
  listEntries(): DispatchEntry[];
  saveEntry(entry: DispatchEntry): DispatchEntry[];
  deleteEntry(id: string): DispatchEntry[];
  getCompanySuggestions(): string[];
  getTransportSuggestions(): string[];
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): DispatchEntry[];
}

export interface InvoiceStorage {
  listInvoices(): InvoiceRecord[];
  saveInvoice(invoice: InvoiceRecord): InvoiceRecord[];
  deleteInvoice(id: string): InvoiceRecord[];
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): InvoiceRecord[];
}

export interface CalibrationStorage {
  getCalibration(): CalibrationSettings;
  saveCalibration(settings: CalibrationSettings): CalibrationSettings;
  resetCalibration(): CalibrationSettings;
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): CalibrationSettings;
}

const DISPATCH_STORAGE_KEY = "ujwala_roadways_dispatch_entries_v1";
const INVOICE_STORAGE_KEY = "ujwala_roadways_invoices_v1";
const CALIBRATION_STORAGE_KEY = "ujwala_roadways_printer_calibration_v1";
const COMPANY_STORAGE_KEY = "ujwala_roadways_companies_v1";
const PARTY_PROFILE_STORAGE_KEY = "ujwala_roadways_party_profiles_v1";

const EMPTY_DISPATCH_ENTRIES: DispatchEntry[] = [];
const EMPTY_INVOICES: InvoiceRecord[] = [];
const EMPTY_COMPANIES: CompanyProfile[] = [];
const EMPTY_PARTY_PROFILES: PartyProfile[] = [];
export const DEFAULT_CALIBRATION: CalibrationSettings = {
  offsetXMm: 0,
  offsetYMm: 0,
  scale: 1,
};

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

export function collectUniqueValues(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of values) {
    const trimmed = val.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

// --- Dispatch Entries Storage ---
let dispatchCachedRaw: string | null = null;
let dispatchCachedParsed: DispatchEntry[] = EMPTY_DISPATCH_ENTRIES;
const dispatchListeners = new Set<() => void>();

function readRawDispatchEntries(): DispatchEntry[] {
  if (!isBrowser()) return EMPTY_DISPATCH_ENTRIES;
  try {
    const raw = window.localStorage.getItem(DISPATCH_STORAGE_KEY);
    if (raw === dispatchCachedRaw) return dispatchCachedParsed;
    dispatchCachedRaw = raw;
    if (!raw) {
      dispatchCachedParsed = EMPTY_DISPATCH_ENTRIES;
      return dispatchCachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      dispatchCachedParsed = EMPTY_DISPATCH_ENTRIES;
      return dispatchCachedParsed;
    }
    dispatchCachedParsed = parsed.filter(
      (item): item is DispatchEntry =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as DispatchEntry).id === "string" &&
        typeof (item as DispatchEntry).company === "string" &&
        Array.isArray((item as DispatchEntry).parties)
    );
    return dispatchCachedParsed;
  } catch {
    return EMPTY_DISPATCH_ENTRIES;
  }
}

function writeRawDispatchEntries(entries: DispatchEntry[]): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(entries);
    window.localStorage.setItem(DISPATCH_STORAGE_KEY, serialized);
    dispatchCachedRaw = serialized;
    dispatchCachedParsed = entries;
    dispatchListeners.forEach((l) => l());
  } catch {
    // Ignore quota errors cleanly
  }
}

class LocalDispatchStorage implements DispatchStorage {
  listEntries(): DispatchEntry[] {
    return readRawDispatchEntries();
  }

  saveEntry(entry: DispatchEntry): DispatchEntry[] {
    const existing = readRawDispatchEntries();
    const index = existing.findIndex((item) => item.id === entry.id);
    const updated =
      index >= 0
        ? [entry, ...existing.filter((item) => item.id !== entry.id)]
        : [entry, ...existing];
    writeRawDispatchEntries(updated);
    return updated;
  }

  deleteEntry(id: string): DispatchEntry[] {
    const updated = readRawDispatchEntries().filter((item) => item.id !== id);
    writeRawDispatchEntries(updated);
    return updated;
  }

  getCompanySuggestions(): string[] {
    return collectUniqueValues(
      readRawDispatchEntries().map((entry) => entry.company)
    );
  }

  getTransportSuggestions(): string[] {
    return collectUniqueValues(
      readRawDispatchEntries().map((entry) => entry.transport)
    );
  }

  subscribe(listener: () => void): () => void {
    dispatchListeners.add(listener);
    if (isBrowser()) {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === DISPATCH_STORAGE_KEY) {
          dispatchCachedRaw = null;
          listener();
        }
      };
      window.addEventListener("storage", handleStorage);
      return () => {
        dispatchListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
      };
    }
    return () => {
      dispatchListeners.delete(listener);
    };
  }

  getServerSnapshot(): DispatchEntry[] {
    return EMPTY_DISPATCH_ENTRIES;
  }
}

// --- Invoice Storage ---
let invoiceCachedRaw: string | null = null;
let invoiceCachedParsed: InvoiceRecord[] = EMPTY_INVOICES;
const invoiceListeners = new Set<() => void>();

function readRawInvoices(): InvoiceRecord[] {
  if (!isBrowser()) return EMPTY_INVOICES;
  try {
    const raw = window.localStorage.getItem(INVOICE_STORAGE_KEY);
    if (raw === invoiceCachedRaw) return invoiceCachedParsed;
    invoiceCachedRaw = raw;
    if (!raw) {
      invoiceCachedParsed = EMPTY_INVOICES;
      return invoiceCachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      invoiceCachedParsed = EMPTY_INVOICES;
      return invoiceCachedParsed;
    }
    invoiceCachedParsed = parsed.filter(
      (item): item is InvoiceRecord =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as InvoiceRecord).id === "string" &&
        typeof (item as InvoiceRecord).invoiceNo === "string" &&
        Array.isArray((item as InvoiceRecord).items)
    );
    return invoiceCachedParsed;
  } catch {
    return EMPTY_INVOICES;
  }
}

function writeRawInvoices(invoices: InvoiceRecord[]): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(invoices);
    window.localStorage.setItem(INVOICE_STORAGE_KEY, serialized);
    invoiceCachedRaw = serialized;
    invoiceCachedParsed = invoices;
    invoiceListeners.forEach((l) => l());
  } catch {
    // Ignore quota errors cleanly
  }
}

class LocalInvoiceStorage implements InvoiceStorage {
  listInvoices(): InvoiceRecord[] {
    return readRawInvoices();
  }

  saveInvoice(invoice: InvoiceRecord): InvoiceRecord[] {
    const existing = readRawInvoices();
    const updated = [
      invoice,
      ...existing.filter((item) => item.id !== invoice.id),
    ];
    writeRawInvoices(updated);
    return updated;
  }

  deleteInvoice(id: string): InvoiceRecord[] {
    const updated = readRawInvoices().filter((item) => item.id !== id);
    writeRawInvoices(updated);
    return updated;
  }

  subscribe(listener: () => void): () => void {
    invoiceListeners.add(listener);
    if (isBrowser()) {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === INVOICE_STORAGE_KEY) {
          invoiceCachedRaw = null;
          listener();
        }
      };
      window.addEventListener("storage", handleStorage);
      return () => {
        invoiceListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
      };
    }
    return () => {
      invoiceListeners.delete(listener);
    };
  }

  getServerSnapshot(): InvoiceRecord[] {
    return EMPTY_INVOICES;
  }
}

// --- Printer Calibration Storage ---
let calibCachedRaw: string | null = null;
let calibCachedParsed: CalibrationSettings = DEFAULT_CALIBRATION;
const calibListeners = new Set<() => void>();

function readRawCalibration(): CalibrationSettings {
  if (!isBrowser()) return DEFAULT_CALIBRATION;
  try {
    const raw = window.localStorage.getItem(CALIBRATION_STORAGE_KEY);
    if (raw === calibCachedRaw) return calibCachedParsed;
    calibCachedRaw = raw;
    if (!raw) {
      calibCachedParsed = DEFAULT_CALIBRATION;
      return calibCachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<CalibrationSettings>;
    calibCachedParsed = {
      offsetXMm: Number.isFinite(parsed.offsetXMm) ? Number(parsed.offsetXMm) : 0,
      offsetYMm: Number.isFinite(parsed.offsetYMm) ? Number(parsed.offsetYMm) : 0,
      scale:
        Number.isFinite(parsed.scale) && Number(parsed.scale) > 0
          ? Number(parsed.scale)
          : 1,
    };
    return calibCachedParsed;
  } catch {
    return DEFAULT_CALIBRATION;
  }
}

function writeRawCalibration(settings: CalibrationSettings): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(settings);
    window.localStorage.setItem(CALIBRATION_STORAGE_KEY, serialized);
    calibCachedRaw = serialized;
    calibCachedParsed = settings;
    calibListeners.forEach((l) => l());
  } catch {
    // Ignore quota errors cleanly
  }
}

class LocalCalibrationStorage implements CalibrationStorage {
  getCalibration(): CalibrationSettings {
    return readRawCalibration();
  }

  saveCalibration(settings: CalibrationSettings): CalibrationSettings {
    writeRawCalibration(settings);
    return settings;
  }

  resetCalibration(): CalibrationSettings {
    writeRawCalibration(DEFAULT_CALIBRATION);
    return DEFAULT_CALIBRATION;
  }

  subscribe(listener: () => void): () => void {
    calibListeners.add(listener);
    if (isBrowser()) {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === CALIBRATION_STORAGE_KEY) {
          calibCachedRaw = null;
          listener();
        }
      };
      window.addEventListener("storage", handleStorage);
      return () => {
        calibListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
      };
    }
    return () => {
      calibListeners.delete(listener);
    };
  }

  getServerSnapshot(): CalibrationSettings {
    return DEFAULT_CALIBRATION;
  }
}

export function getCombinedPartySuggestions(
  dispatches: DispatchEntry[],
  invoices: InvoiceRecord[],
  partyProfiles: PartyProfile[] = []
): string[] {
  const fromProfiles = partyProfiles.map((p) => p.name);
  const fromDispatches = dispatches.flatMap((d) =>
    d.parties.map((p) => p.name)
  );
  const fromInvoices = invoices.map((inv) => inv.partyName);
  return collectUniqueValues([
    ...fromProfiles,
    ...fromInvoices,
    ...fromDispatches,
  ]);
}

export function getPartyAddressLookup(
  invoices: InvoiceRecord[]
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const inv of invoices) {
    const key = inv.partyName.trim().toLowerCase();
    if (key && inv.partyAddress.trim() && !map[key]) {
      map[key] = inv.partyAddress;
    }
  }
  return map;
}

// --- Company Profiles Storage ---
export interface CompanyStorage {
  listCompanies(): CompanyProfile[];
  saveCompany(profile: CompanyProfile): CompanyProfile[];
  deleteCompany(id: string): CompanyProfile[];
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): CompanyProfile[];
}

let companyCachedRaw: string | null = null;
let companyCachedParsed: CompanyProfile[] = EMPTY_COMPANIES;
const companyListeners = new Set<() => void>();

function readRawCompanies(): CompanyProfile[] {
  if (!isBrowser()) return EMPTY_COMPANIES;
  try {
    const raw = window.localStorage.getItem(COMPANY_STORAGE_KEY);
    if (raw === companyCachedRaw) return companyCachedParsed;
    companyCachedRaw = raw;
    if (!raw) {
      companyCachedParsed = EMPTY_COMPANIES;
      return companyCachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      companyCachedParsed = EMPTY_COMPANIES;
      return companyCachedParsed;
    }
    companyCachedParsed = parsed.filter(
      (item): item is CompanyProfile =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CompanyProfile).id === "string" &&
        typeof (item as CompanyProfile).name === "string"
    );
    return companyCachedParsed;
  } catch {
    return EMPTY_COMPANIES;
  }
}

function writeRawCompanies(companies: CompanyProfile[]): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(companies);
    window.localStorage.setItem(COMPANY_STORAGE_KEY, serialized);
    companyCachedRaw = serialized;
    companyCachedParsed = companies;
    companyListeners.forEach((l) => l());
  } catch {
    // Ignore quota errors cleanly
  }
}

class LocalCompanyStorage implements CompanyStorage {
  listCompanies(): CompanyProfile[] {
    return readRawCompanies();
  }

  saveCompany(profile: CompanyProfile): CompanyProfile[] {
    const existing = readRawCompanies();
    const updated = [
      profile,
      ...existing.filter((item) => item.id !== profile.id),
    ];
    writeRawCompanies(updated);
    return updated;
  }

  deleteCompany(id: string): CompanyProfile[] {
    const updated = readRawCompanies().filter((item) => item.id !== id);
    writeRawCompanies(updated);
    return updated;
  }

  subscribe(listener: () => void): () => void {
    companyListeners.add(listener);
    if (isBrowser()) {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === COMPANY_STORAGE_KEY) {
          companyCachedRaw = null;
          listener();
        }
      };
      window.addEventListener("storage", handleStorage);
      return () => {
        companyListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
      };
    }
    return () => {
      companyListeners.delete(listener);
    };
  }

  getServerSnapshot(): CompanyProfile[] {
    return EMPTY_COMPANIES;
  }
}

export function findCompanyByName(
  companies: CompanyProfile[],
  name: string
): CompanyProfile | undefined {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  return companies.find((c) => c.name.trim().toLowerCase() === key);
}

// --- Party Profiles Storage ---
export interface PartyProfileStorage {
  listParties(): PartyProfile[];
  saveParty(profile: PartyProfile): PartyProfile[];
  deleteParty(id: string): PartyProfile[];
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): PartyProfile[];
}

let partyCachedRaw: string | null = null;
let partyCachedParsed: PartyProfile[] = EMPTY_PARTY_PROFILES;
const partyListeners = new Set<() => void>();

function readRawParties(): PartyProfile[] {
  if (!isBrowser()) return EMPTY_PARTY_PROFILES;
  try {
    const raw = window.localStorage.getItem(PARTY_PROFILE_STORAGE_KEY);
    if (raw === partyCachedRaw) return partyCachedParsed;
    partyCachedRaw = raw;
    if (!raw) {
      partyCachedParsed = EMPTY_PARTY_PROFILES;
      return partyCachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      partyCachedParsed = EMPTY_PARTY_PROFILES;
      return partyCachedParsed;
    }
    partyCachedParsed = parsed.filter(
      (item): item is PartyProfile =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as PartyProfile).id === "string" &&
        typeof (item as PartyProfile).name === "string"
    );
    return partyCachedParsed;
  } catch {
    return EMPTY_PARTY_PROFILES;
  }
}

function writeRawParties(parties: PartyProfile[]): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(parties);
    window.localStorage.setItem(PARTY_PROFILE_STORAGE_KEY, serialized);
    partyCachedRaw = serialized;
    partyCachedParsed = parties;
    partyListeners.forEach((l) => l());
  } catch {
    // Ignore quota errors cleanly
  }
}

class LocalPartyProfileStorage implements PartyProfileStorage {
  listParties(): PartyProfile[] {
    return readRawParties();
  }

  saveParty(profile: PartyProfile): PartyProfile[] {
    const existing = readRawParties();
    const updated = [
      profile,
      ...existing.filter((item) => item.id !== profile.id),
    ];
    writeRawParties(updated);
    return updated;
  }

  deleteParty(id: string): PartyProfile[] {
    const updated = readRawParties().filter((item) => item.id !== id);
    writeRawParties(updated);
    return updated;
  }

  subscribe(listener: () => void): () => void {
    partyListeners.add(listener);
    if (isBrowser()) {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === PARTY_PROFILE_STORAGE_KEY) {
          partyCachedRaw = null;
          listener();
        }
      };
      window.addEventListener("storage", handleStorage);
      return () => {
        partyListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
      };
    }
    return () => {
      partyListeners.delete(listener);
    };
  }

  getServerSnapshot(): PartyProfile[] {
    return EMPTY_PARTY_PROFILES;
  }
}

export function findPartyByName(
  parties: PartyProfile[],
  name: string
): PartyProfile | undefined {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  return parties.find((p) => p.name.trim().toLowerCase() === key);
}

export const dispatchStorage: DispatchStorage = new LocalDispatchStorage();
export const invoiceStorage: InvoiceStorage = new LocalInvoiceStorage();
export const calibrationStorage: CalibrationStorage =
  new LocalCalibrationStorage();
export const companyStorage: CompanyStorage = new LocalCompanyStorage();
export const partyProfileStorage: PartyProfileStorage =
  new LocalPartyProfileStorage();
