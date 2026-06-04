# E2E Demo — CrossBorder Scout

面向 PM / 工程 / QA 的端到端示範腳本：驗證後端 Match API（mock 靠 `X-Mock-Mode`），並說明擴充功能與 Golden Set 採樣流程。

## 前置條件

- Node.js ≥ 18
- 專案根目錄已 `npm install`

## 一、後端 API Demo（自動）

```bash
# 終端 A：啟動後端
npm run dev:backend

# 終端 B：執行 demo（自動送 X-Mock-Mode: true，不需改 .env）
npm run demo:e2e
```

腳本會：

1. `GET /v1/health` — `mock_mode`、`pa_api_configured`
2. `POST /v1/match`（帶 `X-Mock-Mode: true`）：
   - `4901234567894` → `gtin_exact`（Mock 有價）
   - `4912345678904` → `ambiguous`
   - `1234567890123` → `invalid_gtin`
3. 一筆**不帶** mock header 的請求 → 無 PA-API 時應為 `api_unconfigured`

可覆寫 API 位址：`API_BASE_URL=http://127.0.0.1:3000 npm run demo:e2e`

## 二、擴充功能 + 本地商品頁（手動）

```bash
npm run build:extension
# 要看 mock 價時：
# echo MOCK_MODE=true >> backend/.env && 重啟 dev:backend
npx --yes http-server fixtures -p 8765 -c-1
```

1. Chrome → 載入 `extension/dist`
2. 開啟 `http://127.0.0.1:8765/pchome-product-mock.html`
3. Popup API：`http://localhost:3000`
4. 有 PA-API → 真價；無金鑰 →「尚無法取得日本官方價格」；`MOCK_MODE=true` → Mock 比價

## 三、真實站台（P0）

- PChome：`https://24h.pchome.com.tw/prod/...`

## 相關文件

- [REVIEW.md](../../REVIEW.md)
- [backend/README.md](../../backend/README.md)
- [docs/13-pa-api-onboarding.md](../../docs/13-pa-api-onboarding.md)
