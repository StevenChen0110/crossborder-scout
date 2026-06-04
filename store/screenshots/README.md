# Chrome Web Store 截圖

## 建議尺寸

- **1280×800** 或 **640×400**（PNG/JPEG）
- 至少 **1 张**，建议 **3–5 张**

## 拍摄步骤

1. `npm run build:extension`，加载 `extension/dist`
2. `npm run dev:backend`；本地演示可 `MOCK_MODE=true` 或 fixture + `X-Mock-Mode`（仅截图用）
3. 打开真实 PChome 商品页（含 GTIN 的 3C SKU）或 `fixtures/pchome-product-mock.html`
4. 确保侧边卡完整可见：比价成功、无 GTIN、电压警告各一张
5. 打开 `popup.html` 截图设置页（API 位址说明）
6. 将 PNG 放入本目录，命名如 `01-pchome-match.png`

## 勿提交

含真实 PA-API 密钥、个人浏览历史的截图请本地保存，勿入库。
