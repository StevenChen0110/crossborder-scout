# Chrome Web Store 送审清单（中文）

送审前请逐项勾选；阻塞项见 `docs/BLOCKERS-FOR-USER.md`。

## 账号与套件

- [ ] Google 开发者账号（一次性注册费）
- [ ] 扩展 ZIP：`extension/dist` 经 `npm run build:extension` 产出
- [ ] `manifest.json` 版本号与商店说明一致
- [ ] **隐私权政策 HTTPS URL**（非 `file://`）— 托管 `privacy/index.html`（如 GitHub Pages）并更新 manifest `privacy_policy`
- [ ] `homepage_url` 指向有效说明页或仓库

## 权限说明（审核文案）

- [ ] `storage`：保存 API 位址设定
- [ ] `activeTab` / host permissions：仅在 PChome、momo 商品页读取 GTIN
- [ ] `downloads`：Golden Set CSV 导出（开发/QA；可在商店说明标注）
- [ ] 不请求 broad `host_permissions` 全站

## 合规

- [ ] 联盟链接揭露（卡片免责声明已含）
- [ ] 不收集 PII；分析仅哈希 GTIN（见隐私政策）
- [ ] Amazon Associates / PA-API 披露与 tag 正确（需用户密钥）
- [ ] 台湾消费者相关表述经法务过目（电压/平輸警告为规则式，非法律意见）

## 素材

- [ ] 商店图标 128×128、截图（PChome 商品页 + 卡片态）
- [ ] 简短说明（中文）：GTIN 精确匹配、仅 gtin_exact 显示价格
- [ ] 详细说明：不支持模糊匹配、mock 模式说明

## 技术

- [ ] 生产 API HTTPS + `EXTENSION_ID` 写入后端 `CORS` 白名单
- [ ] 后端速率限制已启用（60 req/min）
- [ ] 移除开发用 `localhost` host_permissions（或仅保留在 dev 分支）

## 测试

- [ ] `npm run build && npm run typecheck && npm run demo:e2e`
- [ ] 真实 PChome 商品页手动测 5 SKU
- [ ] Golden Set 导出 + `npm run golden-set:validate -- data/exports/xxx.csv`

## 发布后

- [ ] 监控 `data/events/`、`data/feedback/`（勿提交 git）
- [ ] 用户反馈渠道（Email / Form）
