#!/usr/bin/env node
/**
 * CrossBorder Scout — E2E demo（後端 API + 可選擴充功能手動步驟）
 *
 * 用法：npm run demo:e2e
 * 前置：npm run dev:backend（預設 http://localhost:3000）
 *
 * 本腳本以 X-Mock-Mode: true 呼叫 /v1/match，不需在 .env 設定 MOCK_MODE。
 */

const API_BASE = (process.env.API_BASE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

const MOCK_HEADERS = {
  "Content-Type": "application/json",
  "X-Mock-Mode": "true",
};

const CASES = [
  {
    label: "gtin_exact（Mock 精確匹配）",
    body: {
      gtin: "4901234567894",
      source_site: "pchome",
      product_id: "MOCK-GTIN-001",
    },
  },
  {
    label: "ambiguous（Mock 多 ASIN）",
    body: {
      gtin: "4912345678904",
      source_site: "pchome",
      product_id: "MOCK-AMBIG",
    },
  },
  {
    label: "invalid_gtin（校驗失敗）",
    body: {
      gtin: "1234567890123",
      source_site: "pchome",
      product_id: "MOCK-INVALID",
    },
  },
  {
    label: "api_unconfigured（無 mock header，需未配置 PA-API）",
    body: {
      gtin: "4901234567894",
      source_site: "pchome",
      product_id: "LIVE-CHECK",
    },
    skipMockHeader: true,
  },
];

function color(text, code) {
  return `\u001b[${code}m${text}\u001b[0m`;
}

async function checkHealth() {
  const url = `${API_BASE}/v1/health`;
  console.log(color("\n▶ 1. 健康檢查", "36"), url);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Health check failed: HTTP ${res.status}`);
  }
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
  if (data.mock_mode) {
    console.log(
      color(
        "  提示：MOCK_MODE=true 時全站 mock；demo 仍會送 X-Mock-Mode 以測 match",
        "33",
      ),
    );
  }
  if (!data.pa_api_configured) {
    console.log(
      color(
        "  PA-API 未配置：正常模式將回 api_unconfigured；帶 X-Mock-Mode 可走 mock",
        "33",
      ),
    );
  }
  return data;
}

async function postMatch(label, body, options = {}) {
  const url = `${API_BASE}/v1/match`;
  const headers = options.skipMockHeader
    ? { "Content-Type": "application/json" }
    : MOCK_HEADERS;
  console.log(color(`\n▶ POST /v1/match — ${label}`, "36"));
  console.log("Request:", JSON.stringify(body, null, 2));
  if (!options.skipMockHeader) {
    console.log(color("  Header: X-Mock-Mode: true", "33"));
  }
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(color(`HTTP ${res.status}`, res.ok ? "32" : "31"));
  console.log(JSON.stringify(data, null, 2));
  return { ok: res.ok, data };
}

function printExtensionSteps() {
  console.log(color("\n▶ 2b. 擴充功能手動驗證（選用）", "33"));
  console.log(`
  1. npm run build:extension && 於 chrome://extensions 載入 extension/dist
  2. backend/.env 設 MOCK_MODE=true（或僅 demo 用 X-Mock-Mode 測 API）
  3. npx http-server fixtures -p 8765 -c-1
  4. 開啟 http://127.0.0.1:8765/pchome-product-mock.html
  5. 確認側邊卡：有 PA-API 顯示真實價；無金鑰顯示「尚無法取得日本官方價格」
  6. Popup「匯出 Golden Set 紀錄」或快捷鍵 Ctrl+Shift+G / ⌘⇧G
`);
}

async function tryPlaywrightFixture() {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    try {
      playwright = await import("puppeteer");
    } catch {
      return false;
    }
  }

  const fixtureUrl = "http://127.0.0.1:8765/pchome-product-mock.html";
  console.log(color("\n▶ 2c. 瀏覽器開啟 fixture（偵測到 Playwright/Puppeteer）", "33"));
  console.log(`請先手動執行：npx http-server fixtures -p 8765 -c-1`);
  console.log(`將開啟：${fixtureUrl}`);

  if (playwright.chromium) {
    const browser = await playwright.chromium.launch({ headless: false });
    const page = await browser.newPage();
    await page.goto(fixtureUrl, { waitUntil: "domcontentloaded" }).catch(() => {
      console.log(color("  （fixture 伺服器未啟動時會失敗，可略過）", "33"));
    });
    console.log("已啟動 Chromium；關閉視窗後繼續…");
    await page.waitForTimeout(8000);
    await browser.close();
    return true;
  }

  if (playwright.launch) {
    const browser = await playwright.launch({ headless: false });
    const page = await browser.newPage();
    await page.goto(fixtureUrl).catch(() => {});
    await new Promise((r) => setTimeout(r, 8000));
    await browser.close();
    return true;
  }

  return false;
}

async function main() {
  console.log(color("CrossBorder Scout — E2E Demo", "1;36"));
  console.log(`API: ${API_BASE}`);

  try {
    await checkHealth();
  } catch (err) {
    console.error(
      color(
        `\n✗ 無法連線後端。請先執行：npm run dev:backend\n  ${err.message}`,
        "31",
      ),
    );
    process.exit(1);
  }

  console.log(color("\n▶ 2. Match API 情境", "36"));
  for (const c of CASES) {
    await postMatch(c.label, c.body, {
      skipMockHeader: c.skipMockHeader,
    });
  }

  printExtensionSteps();
  await tryPlaywrightFixture();

  console.log(color("\n✓ Demo 完成", "32"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
