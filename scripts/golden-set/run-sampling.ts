#!/usr/bin/env npx tsx
/**
 * Golden Set Phase 0 站點抽樣：比較 PChome vs momo 的 GTIN 命中率
 *
 * 用法：
 *   npx tsx scripts/golden-set/run-sampling.ts
 *   npx tsx scripts/golden-set/run-sampling.ts --limit 30 --concurrency 3
 */

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchAndExtractGtin } from "./extract-gtin-offline.js";
import { getSampleUrls, type TaiwanSite } from "./sample-urls.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, "../..");

interface RowResult {
  url: string;
  httpStatus?: number;
  fetchError?: string;
  parseError?: string;
  gtinStatus: "found" | "ambiguous" | "none";
  gtin?: string;
  gtins?: string[];
  sources: string[];
}

interface SiteReport {
  site: TaiwanSite;
  urlSource: "live" | "static";
  sampled: number;
  httpOk: number;
  fetchErrors: number;
  parseErrors: number;
  gtinFound: number;
  gtinAmbiguous: number;
  gtinNone: number;
  hitRate: number;
  ambiguousRate: number;
  sourceBreakdown: Record<string, number>;
  rows: RowResult[];
}

function parseArgs(): { limit: number; concurrency: number } {
  const args = process.argv.slice(2);
  let limit = 50;
  let concurrency = 2;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--limit" && args[i + 1]) limit = parseInt(args[++i], 10);
    if (args[i] === "--concurrency" && args[i + 1])
      concurrency = parseInt(args[++i], 10);
  }
  return { limit, concurrency };
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  let index = 0;

  async function worker(): Promise<void> {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => worker()),
  );
  return results;
}

async function sampleSite(
  site: TaiwanSite,
  limit: number,
  concurrency: number,
): Promise<SiteReport> {
  const { urls, source } = await getSampleUrls(site, { limit, preferLive: true });
  const sourceBreakdown: Record<string, number> = {};

  const rows = await mapPool(urls, concurrency, async (url) => {
    // PChome 對批次抓取敏感，預設較長間隔以降低 429
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));
    const detail = await fetchAndExtractGtin(url);
    for (const s of detail.sources) {
      sourceBreakdown[s] = (sourceBreakdown[s] ?? 0) + 1;
    }

    const row: RowResult = {
      url,
      httpStatus: detail.httpStatus,
      fetchError: detail.fetchError,
      parseError: detail.parseError,
      gtinStatus: detail.result.status,
      sources: detail.sources,
    };
    if (detail.result.status === "found") row.gtin = detail.result.gtin;
    if (detail.result.status === "ambiguous")
      row.gtins = detail.result.gtins;

    return row;
  });

  const httpOk = rows.filter((r) => r.httpStatus && r.httpStatus < 400).length;
  const fetchErrors = rows.filter((r) => r.fetchError).length;
  const parseErrors = rows.filter((r) => r.parseError).length;
  const gtinFound = rows.filter((r) => r.gtinStatus === "found").length;
  const gtinAmbiguous = rows.filter((r) => r.gtinStatus === "ambiguous").length;
  const gtinNone = rows.filter((r) => r.gtinStatus === "none").length;
  const validPages = httpOk || rows.length;

  return {
    site,
    urlSource: source,
    sampled: rows.length,
    httpOk,
    fetchErrors,
    parseErrors,
    gtinFound,
    gtinAmbiguous,
    gtinNone,
    hitRate: validPages ? gtinFound / validPages : 0,
    ambiguousRate: validPages ? gtinAmbiguous / validPages : 0,
    sourceBreakdown,
    rows,
  };
}

function printReport(pchome: SiteReport, momo: SiteReport): void {
  const winner =
    pchome.hitRate > momo.hitRate
      ? "PChome"
      : momo.hitRate > pchome.hitRate
        ? "momo"
        : "tie";

  console.log("\n=== Golden Set 站點抽樣報告 ===\n");
  console.log(
    "| 站點 | URL 來源 | 樣本數 | HTTP 成功 | GTIN 命中 | 命中率 | 歧義 | 解析錯誤 | 抓取錯誤 |",
  );
  console.log("|------|----------|--------|-----------|-----------|--------|------|----------|----------|");
  for (const r of [pchome, momo]) {
    console.log(
      `| ${r.site} | ${r.urlSource} | ${r.sampled} | ${r.httpOk} | ${r.gtinFound} | ${(r.hitRate * 100).toFixed(1)}% | ${r.gtinAmbiguous} | ${r.parseErrors} | ${r.fetchErrors} |`,
    );
  }
  console.log(`\n建議 Phase 0 主站（依 GTIN 命中率）: ${winner}`);
  console.log("\nGTIN 來源分布:");
  for (const r of [pchome, momo]) {
    console.log(`  ${r.site}:`, r.sourceBreakdown);
  }
}

async function main(): Promise<void> {
  const { limit, concurrency } = parseArgs();
  console.log(`抽樣參數: limit=${limit}, concurrency=${concurrency}`);

  const [pchome, momo] = await Promise.all([
    sampleSite("pchome", limit, concurrency),
    sampleSite("momo", limit, concurrency),
  ]);

  printReport(pchome, momo);

  const outDir = join(REPO_ROOT, "data", "golden-set-reports");
  await mkdir(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outPath = join(outDir, `sampling-${stamp}.json`);
  await writeFile(
    outPath,
    JSON.stringify({ generated_at: new Date().toISOString(), pchome, momo }, null, 2),
    "utf8",
  );
  console.log(`\n完整 JSON 已寫入: ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
