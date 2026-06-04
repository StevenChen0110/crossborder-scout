import type { Request } from "express";
import { matchCache } from "../cache/memory.js";
import { isValidGtinChecksum, normalizeGtin } from "./gtin.js";
import { getJpyToTwdRate, estimateTwd } from "./fx.js";
import { evaluateRules, RULES_VERSION } from "./rules.js";
import {
  buildAffiliateUrl,
  isMockModeForced,
  isPaApiConfigured,
  lookupByGtin,
  type PaApiProduct,
} from "./pa-api.js";
import type { MatchRequest, MatchResponse } from "../types.js";

/** Mock GTIN → ASIN index — 僅 MOCK_MODE=true 或 X-Mock-Mode: true 時使用 */
const MOCK_INDEX: Record<string, PaApiProduct | PaApiProduct[]> = {
  "4901234567894": {
    asin: "B0MOCK001",
    title: "示例日本 Amazon 商品（Mock）",
    priceJpy: 12800,
    category: "hair_dryer",
    voltageJp: "100V",
    parallelImport: false,
  },
  "4912345678904": [
    {
      asin: "B0MOCK002A",
      title: "Mock 衝突商品 A",
      priceJpy: 9800,
    },
    {
      asin: "B0MOCK002B",
      title: "Mock 衝突商品 B",
      priceJpy: 10200,
    },
  ],
  "4548736091207": {
    asin: "B0MOCK003",
    title: "Panasonic 吹風機（Mock）",
    priceJpy: 15800,
    category: "hair_dryer",
    voltageJp: "100V",
    parallelImport: true,
  },
};

export function shouldUseMockFromRequest(req: Request): boolean {
  if (isMockModeForced()) return true;
  const header = req.headers["x-mock-mode"];
  const value = Array.isArray(header) ? header[0] : header;
  return value === "true" || value === "1";
}

function resolveMockProducts(gtin: string): PaApiProduct[] {
  const entry = MOCK_INDEX[gtin];
  if (!entry) return [];
  return Array.isArray(entry) ? entry : [entry];
}

type ResolveOutcome =
  | { kind: "ok"; products: PaApiProduct[] }
  | { kind: "api_unconfigured" }
  | { kind: "api_error"; message: string };

async function resolveProducts(
  gtin: string,
  useMock: boolean,
): Promise<ResolveOutcome> {
  if (useMock) {
    return { kind: "ok", products: resolveMockProducts(gtin) };
  }

  if (!isPaApiConfigured()) {
    return { kind: "api_unconfigured" };
  }

  try {
    const result = await lookupByGtin(gtin);
    return { kind: "ok", products: result.products };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "PA-API 查詢失敗，請稍後重試";
    return { kind: "api_error", message };
  }
}

export async function matchProduct(
  req: MatchRequest,
  options?: { useMock?: boolean },
): Promise<MatchResponse> {
  const cacheKey = `match:${req.gtin}:${req.source_site}:${options?.useMock ? "mock" : "live"}`;
  const cached = matchCache.get(cacheKey);
  if (cached) return cached;

  const normalized = normalizeGtin(req.gtin);
  if (!normalized) {
    return {
      match_level: "invalid_gtin",
      message: "GTIN 格式無效",
    };
  }

  if (!isValidGtinChecksum(normalized)) {
    return {
      match_level: "invalid_gtin",
      gtin: normalized,
      message: "GTIN 校驗碼不正確",
    };
  }

  const useMock = options?.useMock ?? isMockModeForced();
  const resolved = await resolveProducts(normalized, useMock);

  if (resolved.kind === "api_unconfigured") {
    const response: MatchResponse = {
      match_level: "api_unconfigured",
      gtin: normalized,
      message:
        "尚未設定 Amazon PA-API，無法取得日本官方價格。請聯絡管理員完成 Associates 申請與金鑰設定。",
    };
    matchCache.set(cacheKey, response, 120);
    return response;
  }

  if (resolved.kind === "api_error") {
    const response: MatchResponse = {
      match_level: "no_match",
      gtin: normalized,
      message: `尚無法取得日本官方價格：${resolved.message}`,
    };
    matchCache.set(cacheKey, response, 120);
    return response;
  }

  const products = resolved.products;

  if (products.length === 0) {
    const response: MatchResponse = {
      match_level: "no_match",
      gtin: normalized,
      message: "找不到對應的日本 Amazon 商品（GTIN 精確比對無結果）",
    };
    matchCache.set(cacheKey, response, 300);
    return response;
  }

  if (products.length > 1) {
    const response: MatchResponse = {
      match_level: "ambiguous",
      gtin: normalized,
      message: "此 GTIN 對應多個 ASIN，無法安全比價",
    };
    matchCache.set(cacheKey, response, 300);
    return response;
  }

  const product = products[0];
  if (!product.priceJpy || product.priceJpy <= 0) {
    return {
      match_level: "no_match",
      gtin: normalized,
      message: "尚無法取得日本官方價格：Amazon 未回傳有效售價",
    };
  }

  const fx = await getJpyToTwdRate();
  const now = new Date().toISOString();

  const warnings = evaluateRules({
    category: product.category,
    voltage_jp: product.voltageJp ?? "100V",
    voltage_tw: "110V",
    parallel_import: product.parallelImport,
  });

  const response: MatchResponse = {
    match_level: "gtin_exact",
    gtin: normalized,
    jp_asin: product.asin,
    title: product.title,
    price_jpy: product.priceJpy,
    price_twd_estimate: estimateTwd(product.priceJpy, fx.rate),
    fx_rate: fx.rate,
    fx_timestamp: fx.timestamp,
    price_updated_at: now,
    warnings,
    affiliate_url: buildAffiliateUrl(product.asin),
    rules_version: RULES_VERSION,
  };

  matchCache.set(cacheKey, response, 600);
  return response;
}

/** 僅 MOCK_MODE=true 時為 true；未配置金鑰不算 mock */
export function isMockMode(): boolean {
  return isMockModeForced();
}
