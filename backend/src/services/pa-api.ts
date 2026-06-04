/**
 * Amazon Product Advertising API 5.0 — 日本站 GTIN/EAN 查詢
 * 未配置金鑰時 lookupByGtin 回傳空陣列；mock 僅在 match 層 MOCK_MODE 或 X-Mock-Mode 啟用
 */

import { normalizeGtin } from "./gtin.js";
import {
  signPaApiRequest,
  type PaApiCredentials,
  type SignedPaApiRequest,
} from "./pa-api-sign.js";

export interface PaApiProduct {
  asin: string;
  title: string;
  priceJpy: number;
  detailPageUrl?: string;
  category?: string;
  voltageJp?: string;
  parallelImport?: boolean;
}

export interface PaApiLookupResult {
  products: PaApiProduct[];
}

const SEARCH_TARGET =
  "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems";

const SEARCH_RESOURCES = [
  "ItemInfo.Title",
  "ItemInfo.ExternalIds",
  "Offers.Listings.Price",
  "Offers.Listings.Availability",
];

function env(key: string): string | undefined {
  const v = process.env[key];
  return v?.trim() || undefined;
}

export function isMockModeForced(): boolean {
  const flag = env("MOCK_MODE")?.toLowerCase();
  return flag === "true" || flag === "1" || flag === "yes";
}

export function getPaApiCredentials(): PaApiCredentials | null {
  if (isMockModeForced()) return null;

  const accessKey =
    env("AMAZON_ACCESS_KEY") ?? env("AMAZON_PA_API_ACCESS_KEY");
  const secretKey =
    env("AMAZON_SECRET_KEY") ?? env("AMAZON_PA_API_SECRET_KEY");
  const partnerTag =
    env("AMAZON_PARTNER_TAG") ?? env("AMAZON_PA_API_PARTNER_TAG");

  if (!accessKey || !secretKey || !partnerTag) return null;

  return {
    accessKey,
    secretKey,
    partnerTag,
    host: env("AMAZON_PA_API_HOST") ?? "webservices.amazon.co.jp",
    region: env("AMAZON_PA_API_REGION") ?? "ap-northeast-1",
    marketplace:
      env("AMAZON_MARKETPLACE") ?? "www.amazon.co.jp",
  };
}

export function isPaApiConfigured(): boolean {
  return getPaApiCredentials() !== null;
}

function itemEans(item: PaApiSearchItem): string[] {
  const eans =
    item.ItemInfo?.ExternalIds?.EANs?.DisplayValues ??
    item.ItemInfo?.ExternalIds?.EANs?.DisplayValue;
  if (!eans) return [];
  return Array.isArray(eans) ? eans.map(String) : [String(eans)];
}

function itemPriceJpy(item: PaApiSearchItem): number {
  const listings = item.Offers?.Listings ?? [];
  for (const listing of listings) {
    const amount = listing.Price?.Amount;
    if (typeof amount === "number" && amount > 0) return amount;
    if (typeof amount === "string") {
      const n = parseFloat(amount);
      if (n > 0) return n;
    }
  }
  return 0;
}

interface PaApiSearchItem {
  ASIN?: string;
  DetailPageURL?: string;
  ItemInfo?: {
    Title?: { DisplayValue?: string };
    ExternalIds?: {
      EANs?: { DisplayValues?: string[]; DisplayValue?: string };
    };
  };
  Offers?: {
    Listings?: Array<{
      Price?: { Amount?: number | string; Currency?: string };
    }>;
  };
}

interface SearchItemsResponse {
  SearchResult?: { Items?: PaApiSearchItem[] };
  Errors?: Array<{ Code?: string; Message?: string }>;
}

async function callSearchItems(
  creds: PaApiCredentials,
  gtin: string,
): Promise<PaApiSearchItem[]> {
  const payload = {
    Marketplace: creds.marketplace,
    PartnerType: "Associates",
    PartnerTag: creds.partnerTag,
    Keywords: gtin,
    SearchIndex: "All",
    ItemCount: 10,
    Resources: SEARCH_RESOURCES,
  };

  const signed: SignedPaApiRequest = signPaApiRequest(
    creds,
    SEARCH_TARGET,
    payload,
  );

  const res = await fetch(signed.url, {
    method: "POST",
    headers: signed.headers,
    body: signed.body,
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(
      `PA-API HTTP ${res.status}: ${text.slice(0, 500)}`,
    );
  }

  let data: SearchItemsResponse;
  try {
    data = JSON.parse(text) as SearchItemsResponse;
  } catch {
    throw new Error("PA-API 回應非 JSON");
  }

  if (data.Errors?.length) {
    const msg = data.Errors.map((e) => `${e.Code}: ${e.Message}`).join("; ");
    throw new Error(`PA-API 錯誤: ${msg}`);
  }

  return data.SearchResult?.Items ?? [];
}

function mapItemToProduct(item: PaApiSearchItem): PaApiProduct | null {
  const asin = item.ASIN;
  if (!asin) return null;
  const title =
    item.ItemInfo?.Title?.DisplayValue?.trim() ?? `Amazon JP ${asin}`;
  return {
    asin,
    title,
    priceJpy: itemPriceJpy(item),
    detailPageUrl: item.DetailPageURL,
  };
}

function filterByGtinMatch(
  items: PaApiSearchItem[],
  normalizedGtin: string,
): PaApiProduct[] {
  const matched: PaApiProduct[] = [];

  for (const item of items) {
    const eans = itemEans(item);
    const hit = eans.some((ean) => normalizeGtin(ean) === normalizedGtin);
    if (!hit) continue;
    const product = mapItemToProduct(item);
    if (product) matched.push(product);
  }

  const byAsin = new Map<string, PaApiProduct>();
  for (const p of matched) byAsin.set(p.asin, p);
  return [...byAsin.values()];
}

export async function lookupByGtin(gtin: string): Promise<PaApiLookupResult> {
  const creds = getPaApiCredentials();
  if (!creds) {
    return { products: [] };
  }

  const normalized = normalizeGtin(gtin);
  if (!normalized) {
    return { products: [] };
  }

  const items = await callSearchItems(creds, normalized);
  const products = filterByGtinMatch(items, normalized);

  return { products };
}

export function buildAffiliateUrl(asin: string): string {
  const tag =
    process.env.AMAZON_AFFILIATE_TAG ??
    process.env.AMAZON_PARTNER_TAG ??
    process.env.AMAZON_PA_API_PARTNER_TAG ??
    "crossborder-20";
  return `https://www.amazon.co.jp/dp/${asin}?tag=${encodeURIComponent(tag)}`;
}
