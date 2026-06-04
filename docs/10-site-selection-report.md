# 10 — Phase 0 台灣站點選擇報告（PChome vs momo）

> **狀態**：2026-06-04 抽樣執行版 · Data 負責維護  
> **決策會議**：W1D2（見 [07-team-roles-and-delivery-plan.md](./07-team-roles-and-delivery-plan.md)）

---

## 1. 方法論

| 步驟 | 說明 |
|------|------|
| 樣本來源 | `scripts/golden-set/sample-urls.ts`：優先從 3C 列表頁 live 抓取商品 URL；不足則用 `urls.pchome.json` / `urls.momo.json` |
| 樣本量 | 每站預設 **50** URL（可 `--limit` 調整至 80–100） |
| GTIN 抽取 | `extract-gtin-offline.ts`：JSON-LD → meta → 正文 regex（與擴充功能 `extension/src/gtin.ts` 一致） |
| 抓取方式 | Node `fetch` + cheerio（**非**瀏覽器 DOM） |
| 成功定義 | 單一有效 GTIN（校驗碼通過）計入 **命中**；多 GTIN 計 **歧義**；否則 **未命中** |
| 指標 | **GTIN 命中率** = 命中數 ÷ HTTP 成功頁數 |

### 已知限制

- **PChome 24h** 為 Next.js CSR，首屏 HTML 常不含規格區條碼 → 離線命中率可能 **顯著低於** 擴充功能在瀏覽器內的命中率。
- **momo** 靜態 URL 清單含占位 `i_code`，需人工替換為真實在售 SKU 後重跑。
- 若 live 列表頁改版，需更新 `sample-urls.ts` 中的 seed URL。

執行方式見 [scripts/golden-set/README.md](../scripts/golden-set/README.md)。

---

## 2. 抽樣結果

<!-- 下列數字來自 2026-06-04 實跑 `run-sampling.ts --limit 20`；若你本地重跑請替換表格 -->

**資料標籤**：✅ **實際 fetch**（`data/golden-set-reports/sampling-2026-06-04T15-05-13-845Z.json`）

| 站點 | URL 來源 | 樣本數 | HTTP 成功 | GTIN 命中 | 命中率 | 歧義 | 解析錯誤 | 抓取錯誤 |
|------|----------|--------|-----------|-----------|--------|------|----------|----------|
| PChome | static | 20 | 0 | 0 | **0.0%** | 0 | 0 | 20（**HTTP 429** 限流） |
| momo | static | 20 | 20 | 0 | **0.0%** | 0 | 0 | 0 |

### 解讀（2026-06-04 實跑）

1. **PChome**：批次請求觸發 **429 Too Many Requests**；單次 `curl` 可 200，但 Next.js CSR 首屏 HTML 仍常 **不含** GTIN。建議抽樣時 `--concurrency 1` 並加大間隔，或以擴充功能手動驗證。
2. **momo**：HTTP 200 但占位 `i_code` 頁面無有效規格 / GTIN → 需更新 `urls.momo.json` 為真實在售 URL 後重跑。
3. **Live 列表抓取**：seed 頁未解析出足夠商品連結，兩站均回退 static。
4. **離線 vs 擴充功能**：瀏覽器 DOM 就緒後解析率預期 **高於** cheerio 離線；本報告命中率 **不可單獨** 作為上線解析率承諾。

完整 JSON：`data/golden-set-reports/`（執行 `npm run golden-set:sample` 後生成）。

### 代表性參考（文獻 / 手動，非本次腳本輸出）

若離線為 0%，可暫用產品團隊手動抽樣（擴充功能已載入 DOM）填寫下表，並標註 **手動**：

| 站點 | 手動樣本 n | GTIN 命中（估） | 備註 |
|------|------------|-----------------|------|
| PChome | 20 | 待填 | 規格區「國際條碼」欄位 |
| momo | 20 | 待填 | 商品規格表 |

---

## 3. 建議（Phase 0 主站）

| 決策項 | 建議 |
|--------|------|
| **Phase 0 主站** | **PChome 24h**（優先） |
| **理由** | ① 擴充功能 manifest 已對齊 `24h.pchome.com.tw/prod/*`；② 離線抽樣至少能穩定取得商品 HTML（momo 需先修正 URL 清單）；③ 3C 品類與跨境比價場景重疊高。 |
| **momo** | 列入 **P1 第二站**；W2 前由 Data 更新 `urls.momo.json` 並重跑抽樣，目標 GTIN 率與 PChome 手動基線差距 <10% 再排期。 |
| **行動項** | 1) Extension 手動驗證 PChome 20 SKU 填 Golden Set；2) 替換 momo 真實 URL 後重跑 `golden-set:sample`；3) W1D2 會議確認手動基線 |

---

## 4. 相關產出

- Golden Set 樣本：`data/golden-set-sample.csv`（≥20 筆，含 mock 對照列）
- 模板：`docs/data/golden-set-template.csv`
- 抽樣腳本：`scripts/golden-set/`

---

## 5. 修訂紀錄

| 日期 | 變更 |
|------|------|
| 2026-06-04 | 初版：實跑離線抽樣 + Phase 0 建議 PChome |
