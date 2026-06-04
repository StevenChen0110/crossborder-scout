/**
 * GTIN 校验（@crossborder-scout/shared）+ 离线抽取辅助。
 */

import {
  isValidGtinChecksum,
  normalizeGtin,
  toGtin13,
} from "@crossborder-scout/shared";

export { isValidGtinChecksum, normalizeGtin, toGtin13 };

export type GtinExtractResult =
  | { status: "found"; gtin: string; sources: string[] }
  | { status: "ambiguous"; gtins: string[]; sources: string[] }
  | { status: "none" };

export function dedupeGtins(candidates: string[]): string[] {
  const valid = new Set<string>();
  for (const raw of candidates) {
    const n = normalizeGtin(raw);
    if (n && isValidGtinChecksum(n)) valid.add(n);
  }
  return [...valid];
}

export function finalizeExtract(
  candidates: string[],
  sources: string[],
): GtinExtractResult {
  const unique = dedupeGtins(candidates);
  if (unique.length === 0) return { status: "none" };
  if (unique.length === 1) {
    return { status: "found", gtin: unique[0], sources };
  }
  return { status: "ambiguous", gtins: unique, sources };
}
