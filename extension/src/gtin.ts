import {
  isValidGtinChecksum,
  normalizeGtin,
} from "@crossborder-scout/shared";

export { isValidGtinChecksum, normalizeGtin };

function collectFromJsonLd(): string[] {
  const found: string[] = [];
  const scripts = document.querySelectorAll(
    'script[type="application/ld+json"]',
  );

  for (const script of Array.from(scripts)) {
    try {
      const data = JSON.parse(script.textContent ?? "");
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        extractProductGtins(item, found);
      }
    } catch {
      // ignore malformed JSON-LD
    }
  }
  return found;
}

function extractProductGtins(node: unknown, found: string[]): void {
  if (!node || typeof node !== "object") return;

  const obj = node as Record<string, unknown>;
  const type = obj["@type"];
  const types = Array.isArray(type) ? type : type ? [type] : [];

  if (types.some((t) => String(t).toLowerCase() === "product")) {
    for (const key of ["gtin13", "gtin", "gtin12", "gtin14", "ean", "isbn"]) {
      const val = obj[key];
      if (typeof val === "string") {
        const n = normalizeGtin(val);
        if (n && isValidGtinChecksum(n)) found.push(n);
      }
    }
  }

  if (obj["@graph"] && Array.isArray(obj["@graph"])) {
    for (const child of obj["@graph"]) extractProductGtins(child, found);
  }
}

function collectFromMeta(): string[] {
  const found: string[] = [];
  const selectors = [
    'meta[property="product:gtin13"]',
    'meta[property="product:gtin"]',
    'meta[property="product:ean"]',
    'meta[name="gtin"]',
    'meta[name="gtin13"]',
    'meta[itemprop="gtin13"]',
    'meta[itemprop="gtin"]',
  ];

  for (const sel of selectors) {
    const el = document.querySelector(sel);
    const content = el?.getAttribute("content");
    if (content) {
      const n = normalizeGtin(content);
      if (n && isValidGtinChecksum(n)) found.push(n);
    }
  }
  return found;
}

function collectFromPageText(): string[] {
  const found: string[] = [];
  const text = document.body?.innerText ?? "";

  const labeled = text.matchAll(
    /(?:國際條碼|GTIN|EAN|JAN|條碼)[：:\s]*([0-9][0-9\s-]{6,20}[0-9])/gi,
  );
  for (const m of labeled) {
    const n = normalizeGtin(m[1]);
    if (n && isValidGtinChecksum(n)) found.push(n);
  }

  const bare = text.matchAll(/\b(4[0-9]{12})\b/g);
  for (const m of bare) {
    const n = normalizeGtin(m[1]);
    if (n && isValidGtinChecksum(n)) found.push(n);
  }

  return found;
}

export type ExtractionMethod = "jsonld" | "meta" | "regex";

export type GtinExtractResult =
  | { status: "found"; gtin: string }
  | { status: "ambiguous"; gtins: string[] }
  | { status: "none" };

export type GtinExtractDetail =
  | { status: "found"; gtin: string; method: ExtractionMethod }
  | { status: "ambiguous"; gtins: string[]; method: ExtractionMethod }
  | { status: "none" };

function primaryMethodForGtin(
  gtin: string,
  layers: { method: ExtractionMethod; gtins: string[] }[],
): ExtractionMethod {
  for (const layer of layers) {
    if (layer.gtins.includes(gtin)) return layer.method;
  }
  return "regex";
}

function primaryMethodForAmbiguous(
  layers: { method: ExtractionMethod; gtins: string[] }[],
): ExtractionMethod {
  for (const layer of layers) {
    const unique = [...new Set(layer.gtins)];
    if (unique.length > 1) return layer.method;
  }
  for (const layer of layers) {
    if (layer.gtins.length > 0) return layer.method;
  }
  return "regex";
}

export function extractGtinDetail(): GtinExtractDetail {
  const layers: { method: ExtractionMethod; gtins: string[] }[] = [
    { method: "jsonld", gtins: collectFromJsonLd() },
    { method: "meta", gtins: collectFromMeta() },
    { method: "regex", gtins: collectFromPageText() },
  ];

  const all = layers.flatMap((l) => l.gtins);
  const unique = [...new Set(all)];
  if (unique.length === 0) return { status: "none" };
  if (unique.length === 1) {
    return {
      status: "found",
      gtin: unique[0],
      method: primaryMethodForGtin(unique[0], layers),
    };
  }
  return {
    status: "ambiguous",
    gtins: unique,
    method: primaryMethodForAmbiguous(layers),
  };
}

export function extractGtin(): GtinExtractResult {
  const detail = extractGtinDetail();
  if (detail.status === "none") return { status: "none" };
  if (detail.status === "found") {
    return { status: "found", gtin: detail.gtin };
  }
  return { status: "ambiguous", gtins: detail.gtins };
}

export function detectSourceSite(): "pchome" | "momo" | null {
  const host = window.location.hostname;
  if (host.includes("pchome.com.tw")) return "pchome";
  if (host === "localhost" || host === "127.0.0.1") {
    const path = window.location.pathname;
    if (path.includes("/prod/") || path.includes("pchome-product-mock")) {
      return "pchome";
    }
  }
  // P1: import { detectMomoSourceSite, detectMomoLocalFixture } from "./sites/momo.js";
  return null;
}

export function extractProductId(): string | undefined {
  const path = window.location.pathname;
  const pchome = path.match(/\/prod\/([^/?#]+)/);
  if (pchome) return pchome[1];
  return undefined;
}
