# CrossBorder Scout — Backend API

Node.js + TypeScript API for GTIN → Japan Amazon matching.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/health` | Health check + mock mode flag |
| POST | `/v1/match` | GTIN lookup |
| POST | `/v1/feedback` | User feedback → `data/feedback/feedback.jsonl` |
| POST | `/v1/events` | Analytics events → `data/events/events.jsonl` (prod) |

### POST /v1/match

```json
{
  "gtin": "4901234567890",
  "source_site": "pchome",
  "product_id": "optional-sku-id"
}
```

Response `match_level` values:

- `gtin_exact` — unique ASIN, includes price
- `no_match` — PA-API 已配置但无 GTIN 精确对应或 API 错误
- `api_unconfigured` — 未配置 PA-API（不返回 mock 价）
- `no_asin` — 保留兼容；新逻辑优先 `no_match`
- `ambiguous` — multiple ASINs
- `invalid_gtin` — format/checksum failure

## Local development

```bash
cp .env.example .env
npm install
npm run dev
```

Server runs at `http://localhost:3000`.

## Mock mode（僅開發 / demo）

記憶體 **MOCK_INDEX** 僅在下列情況使用（**不**因缺少金鑰而自動 mock）：

- `MOCK_MODE=true`（`backend/.env`）
- HTTP 請求帶 `X-Mock-Mode: true`（`npm run demo:e2e`）

未配置 PA-API 且未啟用 mock 時，`POST /v1/match` 回 `api_unconfigured`。

Test GTINs（需 mock 模式）:

| GTIN | Result |
|------|--------|
| `4901234567894` | `gtin_exact` with price ¥12,800 |
| `4912345678904` | `ambiguous` |
| `4548736091207` | `gtin_exact` with 100V + 平輸 warnings |
| any other valid GTIN | `no_match` |

## Amazon PA-API 5.0（日本）設定

### 前置條件

1. 註冊 [Amazon アソシエイト（日本）](https://affiliate.amazon.co.jp/)
2. 在 Associates 後台申請 **Product Advertising API** 存取金鑰
3. 帳號需有 **3 筆合格銷售** 後 PA-API 才會啟用（官方政策，常見卡點）
4. `Partner Tag` 與連結中的 `tag=` 一致

### 環境變數（`backend/.env`）

| 變數 | 必填 | 說明 |
|------|------|------|
| `AMAZON_ACCESS_KEY` | ✅ | PA-API Access Key |
| `AMAZON_SECRET_KEY` | ✅ | PA-API Secret Key |
| `AMAZON_PARTNER_TAG` | ✅ | Associates Partner Tag |
| `AMAZON_MARKETPLACE` | 建議 | 預設 `www.amazon.co.jp` |
| `AMAZON_PA_API_HOST` | 選填 | 預設 `webservices.amazon.co.jp` |
| `AMAZON_PA_API_REGION` | 選填 | 預設 `ap-northeast-1` |
| `MOCK_MODE` | 選填 | `true` 強制 mock（開發/demo）；預設 `false` |
| `AMAZON_AFFILIATE_TAG` | 選填 | 產生 `affiliate_url` 的 tag |

相容舊名：`AMAZON_PA_API_ACCESS_KEY` / `SECRET` / `PARTNER_TAG`。

**切勿將 `.env` 提交至 git。**

### 行為說明

`lookupByGtin` 使用 **SearchItems**（Keywords = GTIN），再以 `ItemInfo.ExternalIds.EANs` 過濾：

| PA-API 結果 | `match_level` |
|-------------|----------------|
| 0 個 EAN 相符 ASIN | `no_asin` |
| >1 個 ASIN | `ambiguous`（不比價） |
| 恰好 1 個且有價格 | `gtin_exact` |

實作：`src/services/pa-api.ts` + AWS Sig V4 簽名 `pa-api-sign.ts`。

### 整合測試

```bash
# 專案根目錄
cp backend/.env.example backend/.env
# 填入金鑰後：
npm run test:pa-api
# 或指定 GTIN
npx tsx scripts/test-pa-api.ts 4548736091234
```

## Production TODO

- [x] PA-API SearchItems + Sig V4
- [ ] GTIN→ASIN 本地索引 + Golden Set 回灌
- [ ] Redis cache layer
- [x] Extension ID CORS（`EXTENSION_ID` + dev chrome-extension://）
- [x] JSONL feedback / events（`data/`，gitignore）
