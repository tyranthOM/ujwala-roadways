export interface BaleParseResult {
  estimatedCount: number | null;
  segments: string[];
}

/**
 * Parses bale specifications such as "13289 to 13298", "13225, 13226",
 * or mixed forms like "12499 to 12500, 12601, 12602".
 */
export function parseBaleNumbers(raw: string): BaleParseResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { estimatedCount: null, segments: [] };
  }

  const parts = trimmed
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  let total = 0;
  let allNumeric = true;

  for (const part of parts) {
    const rangeMatch = /^(\d+)\s*(?:to|-)\s*(\d+)$/i.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
        total += end - start + 1;
      } else {
        allNumeric = false;
      }
      continue;
    }

    if (/^\d+$/.test(part)) {
      total += 1;
      continue;
    }

    allNumeric = false;
  }

  return {
    estimatedCount: allNumeric && total > 0 ? total : null,
    segments: parts,
  };
}
