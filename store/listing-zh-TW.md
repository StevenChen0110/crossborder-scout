# Chrome Web Store 上架文案（繁體中文）

## 擴充功能名稱

CrossBorder Scout — 台日 3C 比價助手

## 簡短說明（132 字元內）

在 PChome 商品頁以國際條碼（GTIN/JAN）對照日本 Amazon 官方價，並提示電壓與保固風險。

## 詳細說明

CrossBorder Scout 協助您在 **PChome 24h 購物** 瀏覽 3C、家電時，快速判斷同一國際條碼在日本 Amazon 的參考價格與跨境風險。

**功能重點**

- 僅在商品頁讀取公開頁面資訊（GTIN / 規格），不向電商回傳個人資料
- **GTIN 精確匹配** 才顯示完整比價卡；多條碼或無條碼時保守不顯示價格
- 電壓（100V / 110V）與平輸保固提示
- 支援 Golden Set 品質匯出（快捷鍵 Ctrl+Shift+G / ⌘⇧G）

**資料來源**

- 日本價格來自 **Amazon Product Advertising API**（需後端合法金鑰；未配置時如實顯示「尚無法取得日本官方價格」，不顯示虛構金額）

**Phase 0**

- 僅支援 **PChome** 商品頁；momo 列為後續版本

**連結**

- 隱私權政策：https://stevenchen0110.github.io/crossborder-scout/#privacy
- 首頁：https://stevenchen0110.github.io/crossborder-scout/

## 權限說明（送審用）

| 權限 | 理由 |
|------|------|
| `storage` | 儲存 API 位址、Golden Set 採樣紀錄（本機） |
| `activeTab` | 僅在使用者已開啟的分頁讀取商品 DOM |
| `downloads` | 匯出 Golden Set CSV 供品質驗證 |
| `host_permissions`: `24h.pchome.com.tw` | Phase 0 比價目標站 |
| `host_permissions`: `ecapi.pchome.com.tw` | 必要時讀取公開商品 API（若頁面使用） |
| `host_permissions`: 開發用 localhost | 本地開發與 fixture 測試；**上架前請改為生產 API HTTPS 網域** |

## 類別建議

購物、生產力工具

## 隱私實務

- 不蒐集可識別個人身分之資料
- GTIN 比對請求送至您設定的後端；詳見隱私權政策

## 版本備註（0.1.0）

- Phase 0：PChome only、GTIN-only 比價
