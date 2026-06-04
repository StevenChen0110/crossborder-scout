# CrossBorder Scout

面向台湾用户的 Chrome 扩展：在 **PChome** 商品页（Phase 0）以 **GTIN / JAN 精确匹配** 对照日本 Amazon 官方价，并提供规则式电压、保固风险提示。momo 为 P1。

**原则**：Trust > Coverage > AI cleverness

---

## 从这里开始

| 文档 | 说明 |
|------|------|
| **[REVIEW.md](./REVIEW.md)** | 评审单一入口：已完成项 vs 您须完成项 |
| **[docs/BLOCKERS-FOR-USER.md](./docs/BLOCKERS-FOR-USER.md)** | 仅剩阻塞项（PA-API、push、Golden Set、商店） |

**隐私 / 主页（商店必填）**：https://stevenchen0110.github.io/crossborder-scout/

---

## 快速开始

```bash
npm install
npm run build
cp backend/.env.example backend/.env
npm run dev:backend   # http://localhost:3000
npm run build:extension
```

Chrome → `chrome://extensions` → 加载 **`extension/dist`**。

| 命令 | 说明 |
|------|------|
| `npm run typecheck` | 全 workspace 类型检查 |
| `npm run lint` | ESLint |
| `npm run demo:e2e` | API 演示（`X-Mock-Mode`，需后端） |
| `npm run package:extension` | 打包 zip 供 Chrome 商店上传 |
| `npm run golden-set:merge -- <export.csv>` | 合并扩展导出 CSV |
| `npm run golden-set:validate -- <csv>` | 85% GTIN 闸门（需实页数据） |
| `npm run test:pa-api` | PA-API 连通（需您的密钥） |

**生产扩展**：`cp extension/.env.production.example extension/.env.production` → 填 `API_BASE_URL` → `npm run build:extension`

**Docker API**：`docker compose up --build`（见 [docs/14-production-deploy.md](./docs/14-production-deploy.md)）

---

## 目录结构

```
├── REVIEW.md
├── .github/workflows/     # ci.yml + deploy-privacy.yml
├── docs/                  # 01–14、阻塞项、隐私
├── privacy/               # GitHub Pages
├── packages/shared/       # GTIN 校验
├── extension/             # Chrome MV3（P0 PChome）
├── backend/               # Express API + Dockerfile
├── store/                 # 商店文案与截图说明
├── scripts/               # golden-set、e2e、package、setup-github
└── data/                  # 样本 CSV（运行时 events 已 gitignore）
```

---

## Phase 0 状态

- GTIN-only；仅 `gtin_exact` 显示完整价格卡
- **无 PA-API 时不显示虚构日元**
- CI：`push`/`PR` 自动 build + lint + `demo:e2e`

完整文档：[docs/README.md](./docs/README.md)
