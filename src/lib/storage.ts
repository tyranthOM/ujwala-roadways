import type { DispatchEntry } from "@/types/dispatch";

export interface DispatchStorage {
  listEntries(): DispatchEntry[];
  saveEntry(entry: DispatchEntry): DispatchEntry[];
  deleteEntry(id: string): DispatchEntry[];
  getCompanySuggestions(): string[];
  getTransportSuggestions(): string[];
  subscribe(listener: () => void): () => void;
  getServerSnapshot(): DispatchEntry[];
}

const STORAGE_KEY = "ujwala_roadways_dispatch_entries_v1";
const EMPTY_ENTRIES: DispatchEntry[] = [];

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

let cachedRaw: string | null = null;
let cachedParsed: DispatchEntry[] = EMPTY_ENTRIES;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function readRawEntries(): DispatchEntry[] {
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
    cachedParsed = parsed.filter(
      (item): item is DispatchEntry =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as DispatchEntry).id === "string" &&
        typeof (item as DispatchEntry).company === "string" &&
        Array.isArray((item as DispatchEntry).parties)
    );
    return cachedParsed;
  } catch {
    return EMPTY_ENTRIES;
  }
}

function writeRawEntries(entries: DispatchEntry[]): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(entries);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = entries;
    notifyListeners();
  } catch {
    // Ignore quota errors cleanly; UI remains responsive
  }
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

class LocalDispatchStorage implements DispatchStorage {
  listEntries(): DispatchEntry[] {
    return readRawEntries();
  }

  saveEntry(entry: DispatchEntry): DispatchEntry[] {
    const existing = readRawEntries();
    const index = existing.findIndex((item) => item.id === entry.id);
    const updated =
      index >= 0
        ? [entry, ...existing.filter((item) => item.id !== entry.id)]
        : [entry, ...existing];
    writeRawEntries(updated);
    return updated;
  }

  deleteEntry(id: string): DispatchEntry[] {
    const existing = readRawEntries();
    const updated = existing.filter((item) => item.id !== id);
    writeRawEntries(updated);
    return updated;
  }

  getCompanySuggestions(): string[] {
    return collectUniqueValues(readRawEntries().map((entry) => entry.company));
  }

  getTransportSuggestions(): string[] {
    return collectUniqueValues(readRawEntries().map((entry) => entry.transport));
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

  getServerSnapshot(): DispatchEntry[] {
    return EMPTY_ENTRIES;
  }
}

/**
 * Active storage adapter. Swap LocalDispatchStorage for an API/Postgres
 * implementation here without changing UI components.
 */
export const dispatchStorage: DispatchStorage = new LocalDispatchStorage();
