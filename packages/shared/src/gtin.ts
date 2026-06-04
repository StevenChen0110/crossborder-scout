/**
 * GTIN/EAN/JAN 校验与规范化 — extension、backend、golden-set 共用。
 * DOM 抽取逻辑保留在 extension/src/gtin.ts。
 */

const GTIN_LENGTHS = new Set([8, 12, 13, 14]);

export function toGtin13(digits: string): string | null {
  if (digits.length === 13) return digits;
  if (digits.length === 12) return `0${digits}`;
  if (digits.length === 8) return `000000${digits}`;
  if (digits.length === 14) return digits.slice(1);
  return null;
}

export function isValidGtinChecksum(gtin: string): boolean {
  const digits = gtin.replace(/\D/g, "");
  if (!GTIN_LENGTHS.has(digits.length)) return false;

  const normalized = toGtin13(digits);
  if (!normalized) return false;

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = parseInt(normalized[i], 10);
    sum += i % 2 === 0 ? d : d * 3;
  }
  const check = (10 - (sum % 10)) % 10;
  return check === parseInt(normalized[12], 10);
}

export function normalizeGtin(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  return toGtin13(digits);
}
