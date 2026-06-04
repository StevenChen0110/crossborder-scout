# CrossBorder Scout — Chrome Extension

Chrome Manifest V3 extension for GTIN-based Japan Amazon price comparison on **PChome** product pages (Phase 0). momo is **P1**.

## Build

```bash
npm install
npm run build
```

Output directory: `extension/dist/`

## Load unpacked

1. Build the extension (see above)
2. Open Chrome → `chrome://extensions`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `extension/dist` folder

## Supported URLs (Phase 0)

- `https://24h.pchome.com.tw/prod/*`
- Local fixtures: `http://127.0.0.1/*`, `http://localhost/*` (e.g. `pchome-product-mock.html`)

### P1: re-enable momo

Add back to `manifest.json`:

- `host_permissions`: `https://www.momo.com.tw/*`, `https://www.momoshop.com.tw/*`
- `content_scripts.matches`: momo `/goods/*` paths

See `scripts/golden-set/urls.momo.json`.

## Configuration

Click the extension icon to set the backend API URL (default: `http://localhost:3000`).

## GTIN extraction priority

1. JSON-LD `Product` schema (`gtin13`, `gtin`, etc.)
2. Meta tags (`product:gtin13`, etc.)
3. Page text regex (`國際條碼`, `JAN`, `EAN`, bare 13-digit JAN)

All GTINs are checksum-validated before API lookup.

## Hard rules (PRD)

- No price without valid GTIN
- No price if API returns 0 or multiple ASINs
- Only `match_level: gtin_exact` shows the full price card
- No fuzzy brand/model matching

## Golden Set 採樣（開發／QA）

在 PChome / momo（或本地 fixture）商品頁上，擴充功能會於每次 GTIN 擷取完成後**自動記錄**一筆採樣（含擷取失敗、歧義、無 GTIN），儲存於 `chrome.storage.local`，最多 **500** 筆（FIFO）。

### 記錄欄位

| 欄位 | 說明 |
|------|------|
| `timestamp` | ISO 時間 |
| `source_site` | `pchome` / `momo` |
| `url` | 商品頁 URL |
| `product_id` | 路徑解析之 SKU（可空） |
| `gtin` | 單一 GTIN；歧義時以 `\|` 串接；無則空 |
| `extraction_method` | `jsonld` / `meta` / `regex` / `none` |
| `page_title_snippet` | 頁面標題（截斷） |
| `user_agent` | 瀏覽器 UA |

### 匯出與清除

1. **Popup**：「匯出 Golden Set 紀錄」下載 CSV；「清除紀錄」清空 storage
2. **快捷鍵**：`Ctrl+Shift+G`（Mac：`⌘⇧G`）— 優先由當前分頁 content script 匯出，否則由 background 觸發下載
3. **側邊卡片底部**（開發／QA 區）：「匯出 Golden Set 紀錄」

CSV 欄位對齊 repo 模板 [`docs/data/golden-set-template.csv`](../docs/data/golden-set-template.csv)，並附加 `extraction_method`、`user_agent`、`collected_at`。`expected_*` 等標註欄位留空，供事後人工或腳本合併。

### 建議流程

1. `npm run dev:backend` 啟動 Mock API
2. 載入 `extension/dist`，設定 API `http://localhost:3000`
3. 瀏覽真實商品頁，或本地 fixture：`npx http-server fixtures -p 8765` → `http://127.0.0.1:8765/pchome-product-mock.html`
4. 累積 20+ 筆後 Popup 匯出 CSV，合併進 `data/golden-set-sample.csv` / 送 PR 審核

完整端到端示範見 [`scripts/e2e-demo/README.md`](../scripts/e2e-demo/README.md)（`npm run demo:e2e`）。

## Production TODO

- [ ] Chrome Web Store listing + privacy policy link
- [ ] Production API URL default
- [ ] Extension ID–restricted CORS on backend
- [ ] Analytics event schema
