import { fxCache } from "../cache/memory.js";

const MOCK_JPY_TWD = 0.215;

export interface FxResult {
  rate: number;
  timestamp: string;
  source: "api" | "mock" | "cache";
}

export async function getJpyToTwdRate(): Promise<FxResult> {
  const cacheKey = "jpy_twd";
  const cached = fxCache.get(cacheKey);
  if (cached) {
    return { ...cached, source: "cache" };
  }

  const ttl = parseInt(process.env.FX_CACHE_TTL_SECONDS ?? "3600", 10);
  const apiUrl = process.env.FX_API_URL;

  if (apiUrl) {
    try {
      const res = await fetch(apiUrl, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = (await res.json()) as {
          rates?: { TWD?: number };
          date?: string;
        };
        const twdPerJpy = data.rates?.TWD;
        if (twdPerJpy && twdPerJpy > 0) {
          const result = {
            rate: twdPerJpy,
            timestamp: data.date ?? new Date().toISOString(),
          };
          fxCache.set(cacheKey, result, ttl);
          return { ...result, source: "api" };
        }
      }
    } catch {
      // fall through to mock
    }
  }

  const mock = {
    rate: MOCK_JPY_TWD,
    timestamp: new Date().toISOString(),
  };
  fxCache.set(cacheKey, mock, ttl);
  return { ...mock, source: "mock" };
}

export function estimateTwd(priceJpy: number, rate: number): number {
  return Math.round(priceJpy * rate);
}
