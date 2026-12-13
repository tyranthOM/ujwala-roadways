import { calcEntryPending, deriveDueStatus } from "./money";
import type { DueEntry, PaymentRecord } from "../types/due";

export interface DuesStorage {
  listEntries(): DueEntry[];
  upsertEntry(entry: DueEntry): DueEntry[];
  deleteEntry(id: string): DueEntry[];
  recordPayment(id: string, amount: number, date: string): DueEntry[];
  seedEntries(sample: DueEntry[]): DueEntry[];
  clearAll(): DueEntry[];
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): DueEntry[];
}

const STORAGE_KEY = "ujwala_dues_entries_v1";
const EMPTY_ENTRIES: DueEntry[] = [];

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

let cachedRaw: string | null = null;
let cachedParsed: DueEntry[] = EMPTY_ENTRIES;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function normalizeEntry(raw: DueEntry): DueEntry {
  const extraCharges = Array.isArray(raw.extraCharges) ? raw.extraCharges : [];
  const payments = Array.isArray(raw.payments) ? raw.payments : [];
  const amountPaid = Number.isFinite(raw.amountPaid) ? raw.amountPaid : 0;
  const freightAmount = Number.isFinite(raw.freightAmount)
    ? raw.freightAmount
    : 0;

  return {
    ...raw,
    freightAmount,
    extraCharges,
    amountPaid,
    payments,
    status: deriveDueStatus(freightAmount, extraCharges, amountPaid),
  };
}

function readRawEntries(): DueEntry[] {
  if (!isBrowser()) return EMPTY_ENTRIES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ENTRIES;
      return cachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedParsed = EMPTY_ENTRIES;
      return cachedParsed;
    }
    cachedParsed = parsed
      .filter(
        (item): item is DueEntry =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as DueEntry).id === "string" &&
          typeof (item as DueEntry).partyName === "string"
      )
      .map(normalizeEntry);
    return cachedParsed;
  } catch {
    return EMPTY_ENTRIES;
  }
}

function writeRawEntries(entries: DueEntry[]): void {
  if (!isBrowser()) return;
  try {
    const normalized = entries.map(normalizeEntry);
    const serialized = JSON.stringify(normalized);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = normalized;
    notifyListeners();
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function collectUniqueNames(values: string[]): string[] {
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
  return result.sort((a, b) => a.localeCompare(b));
}

class LocalDuesStorage implements DuesStorage {
  listEntries(): DueEntry[] {
    return readRawEntries();
  }

  upsertEntry(entry: DueEntry): DueEntry[] {
    const existing = readRawEntries();
    const normalized = normalizeEntry(entry);
    const exists = existing.some((item) => item.id === normalized.id);
    const updated = exists
      ? existing.map((item) => (item.id === normalized.id ? normalized : item))
      : [normalized, ...existing];
    writeRawEntries(updated);
    return updated;
  }

  deleteEntry(id: string): DueEntry[] {
    const existing = readRawEntries();
    const updated = existing.filter((item) => item.id !== id);
    writeRawEntries(updated);
    return updated;
  }

  recordPayment(id: string, amount: number, date: string): DueEntry[] {
    if (!Number.isFinite(amount) || amount <= 0) {
      return readRawEntries();
    }
    const existing = readRawEntries();
    const payment: PaymentRecord = {
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount,
      date,
    };
    const updated = existing.map((item) => {
      if (item.id !== id) return item;
      const nextPaid = item.amountPaid + amount;
      const nextStatus = deriveDueStatus(
        item.freightAmount,
        item.extraCharges,
        nextPaid
      );
      return {
        ...item,
        amountPaid: nextPaid,
        payments: [...item.payments, payment],
        status: nextStatus,
      };
    });
    writeRawEntries(updated);
    return updated;
  }

  seedEntries(sample: DueEntry[]): DueEntry[] {
    const existing = readRawEntries();
    const existingIds = new Set(existing.map((e) => e.id));
    const merged = [
      ...existing,
      ...sample.filter((item) => !existingIds.has(item.id)),
    ];
    writeRawEntries(merged);
    return merged;
  }

  clearAll(): DueEntry[] {
    writeRawEntries([]);
    return [];
  }

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    if (isBrowser()) {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY) {
          cachedRaw = null;
          listener();
        }
      };
      window.addEventListener("storage", handleStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
      };
    }
    return () => {
      listeners.delete(listener);
    };
  }

  getServerSnapshot(): DueEntry[] {
    return EMPTY_ENTRIES;
  }
}

export function getSearchSuggestions(entries: DueEntry[]): string[] {
  return collectUniqueNames([
    ...entries.map((e) => e.partyName),
    ...entries.map((e) => e.company),
  ]);
}

export function getTotalPendingForEntry(entry: DueEntry): number {
  return calcEntryPending(entry);
}

/**
 * Active storage adapter. Swap LocalDuesStorage for a database/API adapter
 * later without modifying UI components.
 */
export const duesStorage: DuesStorage = new LocalDuesStorage();
