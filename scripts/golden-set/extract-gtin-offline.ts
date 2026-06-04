/**
 * 离线 GTIN 抽取：镜像 extension 的 JSON-LD / meta / 正文 regex 策略（cheerio + fetch）
 */

import * as cheerio from "cheerio";
import {
  dedupeGtins,
  finalizeExtract,
  isValidGtinChecksum,
  normalizeGtin,
  type GtinExtractResult,
} from "./gtin-core.js";

export type ExtractSource = "json_ld" | "meta" | "page_text";

export interface ExtractDetail {
  result: GtinExtractResult;
  sources: ExtractSource[];
  parseError?: string;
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

function collectFromJsonLdHtml(html: string): { gtins: string[]; error?: string } {
  const $ = cheerio.load(html);
  const found: string[] = [];
  let hadMalformed = false;

  $('script[type="application/ld+json"]').each((_, el) => {
    const text = $(el).html()?.trim();
    if (!text) return;
    try {
      const data = JSON.parse(text);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) extractProductGtins(item, found);
    } catch {
      hadMalformed = true;
    }
  });

  return {
    gtins: dedupeGtins(found),
    error: hadMalformed ? "json_ld_malformed" : undefined,
  };
}

function collectFromMetaHtml(html: string): string[] {
  const $ = cheerio.load(html);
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
    const content = $(sel).attr("content");
    if (content) {
      const n = normalizeGtin(content);
      if (n && isValidGtinChecksum(n)) found.push(n);
    }
  }
  return dedupeGtins(found);
}

function collectFromPageTextHtml(html: string): string[] {
  const $ = cheerio.load(html);
  const text = $("body").text() ?? "";
  const found: string[] = [];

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

  return dedupeGtins(found);
}

export function extractGtinFromHtml(html: string): ExtractDetail {
  const candidates: string[] = [];
  const sources: ExtractSource[] = [];
  let parseError: string | undefined;

  const jsonLd = collectFromJsonLdHtml(html);
  if (jsonLd.error) parseError = jsonLd.error;
  if (jsonLd.gtins.length) {
    sources.push("json_ld");
    candidates.push(...jsonLd.gtins);
  }

  const meta = collectFromMetaHtml(html);
  if (meta.length) {
    sources.push("meta");
    candidates.push(...meta);
  }

  const pageText = collectFromPageTextHtml(html);
  if (pageText.length) {
    sources.push("page_text");
    candidates.push(...pageText);
  }

  const result = finalizeExtract(candidates, sources);
  return { result, sources, parseError };
}

const DEFAULT_HEADERS: HeadersInit = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
};

export async function fetchAndExtractGtin(
  url: string,
  timeoutMs = 15_000,
): Promise<ExtractDetail & { url: string; httpStatus?: number; fetchError?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      headers: DEFAULT_HEADERS,
      signal: controller.signal,
      redirect: "follow",
    });
    const httpStatus = res.status;
    if (!res.ok) {
      return {
        url,
        httpStatus,
        fetchError: `http_${httpStatus}`,
        result: { status: "none" },
        sources: [],
      };
    }
    const html = await res.text();
    const detail = extractGtinFromHtml(html);
    return { url, httpStatus, ...detail };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      url,
      fetchError: msg,
      result: { status: "none" },
      sources: [],
    };
  } finally {
    clearTimeout(timer);
  }
}
