/**
 * 取得 Golden Set 抽样 URL：优先尝试分类页抓取，失败则回退静态 JSON。
 */

import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const __dirname = dirname(fileURLToPath(import.meta.url));

export type TaiwanSite = "pchome" | "momo";

export interface UrlListFile {
  site: TaiwanSite;
  category: string;
  updated: string;
  note: string;
  urls: string[];
}

const FETCH_HEADERS: HeadersInit = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
  Accept: "text/html",
};

/** PChome 3C 列表页（可能随站点改版失效） */
const PCHOME_LIST_SEEDS = [
  "https://24h.pchome.com.tw/region/DCBQA7",
  "https://24h.pchome.com.tw/region/DCBQA7?p=2",
];

/** momo 3C 列表页种子 */
const MOMO_LIST_SEEDS = [
  "https://www.momo.com.tw/category/LgrpCategory.jsp?l_code=3199900000",
];

async function loadStatic(site: TaiwanSite): Promise<string[]> {
  const file = site === "pchome" ? "urls.pchome.json" : "urls.momo.json";
  const raw = await readFile(join(__dirname, file), "utf8");
  const data = JSON.parse(raw) as UrlListFile;
  return data.urls;
}

function extractPchomeProductUrls(html: string, base: string): string[] {
  const $ = cheerio.load(html);
  const urls = new Set<string>();
  $('a[href*="/prod/"]').each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    try {
      const u = new URL(href, base);
      if (u.hostname.includes("pchome.com.tw") && u.pathname.includes("/prod/")) {
        urls.add(u.origin + u.pathname);
      }
    } catch {
      // ignore bad URLs
    }
  });
  return [...urls];
}

function extractMomoProductUrls(html: string, base: string): string[] {
  const $ = cheerio.load(html);
  const urls = new Set<string>();
  $('a[href*="GoodsDetail.jsp"]').each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    try {
      const u = new URL(href, base);
      if (u.searchParams.get("i_code")) urls.add(u.toString());
    } catch {
      // ignore
    }
  });
  return [...urls];
}

async function tryLiveDiscover(
  site: TaiwanSite,
  limit: number,
): Promise<{ urls: string[]; live: boolean }> {
  const seeds = site === "pchome" ? PCHOME_LIST_SEEDS : MOMO_LIST_SEEDS;
  const extract =
    site === "pchome" ? extractPchomeProductUrls : extractMomoProductUrls;
  const collected = new Set<string>();

  for (const seed of seeds) {
    try {
      const res = await fetch(seed, { headers: FETCH_HEADERS });
      if (!res.ok) continue;
      const html = await res.text();
      for (const u of extract(html, seed)) {
        collected.add(u);
        if (collected.size >= limit) break;
      }
    } catch {
      // network blocked — fall through
    }
    if (collected.size >= limit) break;
  }

  if (collected.size >= Math.min(20, limit)) {
    return { urls: [...collected].slice(0, limit), live: true };
  }
  return { urls: [], live: false };
}

export interface SampleUrlOptions {
  limit?: number;
  preferLive?: boolean;
}

export async function getSampleUrls(
  site: TaiwanSite,
  options: SampleUrlOptions = {},
): Promise<{ urls: string[]; source: "live" | "static" }> {
  const limit = options.limit ?? 80;
  const preferLive = options.preferLive ?? true;

  if (preferLive) {
    const live = await tryLiveDiscover(site, limit);
    if (live.urls.length > 0) {
      return { urls: live.urls, source: "live" };
    }
  }

  const staticUrls = await loadStatic(site);
  return { urls: staticUrls.slice(0, limit), source: "static" };
}
