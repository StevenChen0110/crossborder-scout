# Golden Set — Phase 0 站點抽樣（PChome vs momo）

比較兩站 3C 商品頁的 **GTIN 可抽取率**，供 W1D2 決定 Phase 0 主站。

## 前置

```bash
cd /path/to/crossborder-scout
npm install
```

根目錄需有 `cheerio`、`tsx`（已列入根 `package.json` devDependencies）。

## 執行抽樣

```bash
# 預設每站 50 筆、並發 2
npm run golden-set:sample

# 自訂樣本數與並發
npx tsx scripts/golden-set/run-sampling.ts --limit 80 --concurrency 3
```

## 輸出解讀

| 欄位 | 意義 |
|------|------|
| **命中率** | `GTIN 命中數 / HTTP 成功頁數`；Phase 0 應選命中率較高者 |
| **歧義** | 同一頁解析出多個有效 GTIN，需人工複核 |
| **解析錯誤** | JSON-LD 格式損壞等 |
| **抓取錯誤** | 逾時、4xx/5xx、被 WAF 阻擋 |

終端會印摘要表；完整逐 URL 結果寫入 `data/golden-set-reports/sampling-*.json`。

## URL 來源

1. **Live**：嘗試從 PChome / momo 3C 列表頁抓取商品連結（`sample-urls.ts`）
2. **Static**：若 live 不足 20 筆，回退 `urls.pchome.json` / `urls.momo.json`

請定期從瀏覽器複製 **真實在售** 商品 URL 更新 JSON（尤其 momo 的 `i_code` 占位需替換）。

## 離線 GTIN 抽取

`extract-gtin-offline.ts` 與擴充功能 `extension/src/gtin.ts` 策略一致：

- `application/ld+json` 內 Product 節點
- `meta[property="product:gtin*"]` 等
- 正文「國際條碼 / GTIN / EAN / JAN」標籤與 `49xxxxxxxxxxx` 裸碼

**限制**：PChome 24h 為 Next.js CSR，初始 HTML 常不含規格區 GTIN；離線 fetch 命中率可能偏低，擴充功能在瀏覽器 DOM 就緒後命中率更高。若離線為 0%，請用擴充功能手動驗證 20 SKU 後更新 `docs/10-site-selection-report.md`。

## 合并扩展导出

```bash
npm run golden-set:merge -- path/to/golden-set-export.csv
# 默认写入 data/golden-set-merged.csv（按 tw_product_url 去重/更新）
```

**85% 闸门无法在 CI 自动通过**：PChome CSR + 429 需真实浏览器会话；请用扩展浏览商品页后导出。

## 导出 CSV 质量闸门（85%）

扩展快捷键或 popup 导出 Golden Set CSV 后：

```bash
npm run golden-set:validate -- path/to/golden-set-export.csv
# 或
npx tsx scripts/golden-set/validate-export.ts --gate 0.85 data/golden-set-sample.csv
```

| 指标 | 说明 |
|------|------|
| GTIN 非空命中率 | `tw_gtin` 非空且非 `missing` 的行占比 |
| 有效 checksum | 通过 `@crossborder-scout/shared` 校验 |
| 默认闸门 | **85%** — 未达标 exit code 1 |

## URL 清单

- PChome：`urls.pchome.json`（30 个真实 prod URL，2026-06-04）
- momo：`urls.momo.json`（P1 占位）+ `urls.momo.README.md`

## 相關文件

- 模板：`docs/data/golden-set-template.csv`
- 站點決策報告：`docs/10-site-selection-report.md`
- 樣本 CSV：`data/golden-set-sample.csv`
- 共用 GTIN：`packages/shared/`
