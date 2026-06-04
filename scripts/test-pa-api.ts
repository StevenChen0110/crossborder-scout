#!/usr/bin/env npx tsx
/**
 * PA-API 整合測試：需在 backend/.env 配置 Associates 金鑰
 *
 *   npx tsx scripts/test-pa-api.ts
 *   npx tsx scripts/test-pa-api.ts 4901234567894
 */

import { config } from "dotenv";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../backend/.env") });

const gtin = process.argv[2] ?? "4901234567894";

async function main(): Promise<void> {
  const paApi = await import("../backend/src/services/pa-api.js");
  const matchSvc = await import("../backend/src/services/match.js");

  console.log("MOCK_MODE forced:", paApi.isMockModeForced());
  console.log("PA-API configured:", paApi.isPaApiConfigured());

  if (!paApi.isPaApiConfigured()) {
    console.log("\n未配置 PA-API：正式環境將回 api_unconfigured（不顯示 mock 價）。");
    console.log("請在 backend/.env 設定：");
    console.log("  AMAZON_ACCESS_KEY, AMAZON_SECRET_KEY, AMAZON_PARTNER_TAG");
    console.log("  AMAZON_MARKETPLACE=www.amazon.co.jp");
    console.log("完整步驟：docs/13-pa-api-onboarding.md");
  }

  console.log(`\n--- lookupByGtin(${gtin}) ---`);
  const lookup = await paApi.lookupByGtin(gtin);
  console.log(JSON.stringify(lookup, null, 2));

  console.log(`\n--- matchProduct ---`);
  const match = await matchSvc.matchProduct(
    { gtin, source_site: "pchome" },
    { useMock: paApi.isMockModeForced() },
  );
  console.log(JSON.stringify(match, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
