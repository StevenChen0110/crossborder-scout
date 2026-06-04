# CrossBorder Scout — 最终评审入口（中文）

> **您只需阅读本文件**，再按需点开链接。Agent 已完成无需密钥的仓库收尾；**PA-API、上架、实页 Golden Set 仍须您本人**（见 [docs/BLOCKERS-FOR-USER.md](./docs/BLOCKERS-FOR-USER.md)）。

---

## 完成度总览

| 类别 | 状态 |
|------|------|
| **DONE by agent** | 见下方 §「Agent 已完成」 |
| **USER must do** | PA-API 密钥、Associates 销售、Git push/Pages 首次启用、浏览 ≥20 PChome 页、Chrome 商店提交、EXTENSION_ID、法务审定 |

---

## Agent 已完成（可勾选验证）

### 仓库与 CI
- [x] `.gitignore` 完整（含 `.env`、`extension/dist`、运行时 `data/`）
- [x] `.github/workflows/ci.yml` — `npm ci` → build → typecheck → lint → 启动 API → `demo:e2e`（`X-Mock-Mode`）
- [x] `.github/workflows/deploy-privacy.yml` — 部署 `privacy/` → GitHub Pages
- [x] `CONTRIBUTING.md` 简要说明
- [ ] **USER**：`git init` 后首次 `push`（或运行 `scripts/setup-github.sh`）

### Chrome Web Store 包
- [x] `extension/icons/` — 16 / 48 / 128 PNG（品牌色块 CB）
- [x] `store/listing-zh-TW.md`、`store/screenshots/README.md`
- [x] `manifest.json` — icons、version、description、Pages URL
- [x] `npm run package:extension` → `dist/crossborder-scout-extension.zip`
- [ ] **USER**：实页截图、商店后台提交

### 生产后端
- [x] `backend/Dockerfile` + 根目录 `docker-compose.yml`（仅 api）
- [x] `docs/14-production-deploy.md`（Railway / Fly / Docker / CORS / EXTENSION_ID）
- [ ] **USER**：部署 HTTPS + 填入 `.env` 密钥

### 扩展生产构建
- [x] `extension/.env.production.example`（`API_BASE_URL`）
- [x] 构建时注入 `__API_BASE_URL__`；HTTPS 时自动加入 `host_permissions`
- [ ] **USER**：复制为 `.env.production` 并填生产 API

### Golden Set
- [x] `scripts/golden-set/import-export-csv.ts` + `npm run golden-set:merge`
- [x] `data/golden-set-sample.csv` — 25 笔 `urls.pchome.json` 真实 URL
- [ ] **USER**：浏览器浏览 ≥20 SKU，`golden-set:validate` 达 85%（CI 无法绕过 PChome 429）

### 代码
- [x] momo 检测移至 `extension/src/sites/momo.ts`（P1 注释）；P0 仅 PChome
- [x] `@crossborder-scout/shared` 统一引用；删除 `packages/shared/src` 多余编译产物
- [x] 真实数据默认；mock 仅 `MOCK_MODE` 或 `X-Mock-Mode`

---

## 1. Chrome 商店 URL（可直接填入）

| 字段 | URL |
|------|-----|
| **homepage_url** | https://stevenchen0110.github.io/crossborder-scout/ |
| **privacy_policy** | https://stevenchen0110.github.io/crossborder-scout/#privacy |
| **源码 / 支持** | https://github.com/stevenchen0110/crossborder-scout |

上架前请完成 [docs/12-github-pages-setup.md](./docs/12-github-pages-setup.md) 并在浏览器确认两链接可访问。

---

## 2. 真实价格：您必须做什么

1. 按 [docs/13-pa-api-onboarding.md](./docs/13-pa-api-onboarding.md) 完成 **Amazon Associates 日本** → **3 笔合格销售** → **PA-API 密钥**
2. 填入 `backend/.env`（`MOCK_MODE=false`）
3. 运行 `npm run test:pa-api` 确认 `pa_api_configured` 与 `gtin_exact`
4. 部署 HTTPS 生产 API（[14-production-deploy.md](./docs/14-production-deploy.md)），扩展设置生产 `apiBaseUrl`
5. 上架后配置 `EXTENSION_ID`（CORS）

**未配置时**：扩展显示「**尚無法取得日本官方價格**」，**不会**显示虚构日元。

---

## 3. 如何运行（5 分钟）

```bash
cd /Users/stevenchen0110/Desktop/vs$
npm install
npm run build
cp backend/.env.example backend/.env
npm run dev:backend          # 终端 A → http://localhost:3000
npm run build:extension      # 终端 B
```

1. Chrome → `chrome://extensions` → 开发者模式 → **加载已解压** → `extension/dist`
2. 真实 PChome 商品页，或 fixture：`npx http-server fixtures -p 8765` → `http://127.0.0.1:8765/pchome-product-mock.html`
3. **本地要看 mock 价**：`backend/.env` 设 `MOCK_MODE=true` 后重启后端
4. `npm run demo:e2e`（自动 `X-Mock-Mode: true`，**不需**改 .env）

**上架包**：`npm run package:extension` → 上传 `dist/crossborder-scout-extension.zip`

---

## 4. 评审员验证步骤

```bash
npm run build && npm run typecheck && npm run lint
npm run dev:backend    # 终端 1
npm run demo:e2e       # 终端 2
```

| 步骤 | 期望 |
|------|------|
| `GET /v1/health` | `mock_mode: false`（除非 .env 设 MOCK_MODE）；`pa_api_configured` 随密钥 |
| `demo:e2e` mock 用例 | `gtin_exact` + ¥12,800（带 X-Mock-Mode） |
| `demo:e2e` live 用例 | `api_unconfigured`（无密钥时） |
| 扩展 + 无 PA-API | 卡片「尚無法取得日本官方價格」 |
| Pages | push `main` 后 Actions 部署；打开 §1 两 URL |

**Golden Set**：浏览 PChome → `Ctrl+Shift+G` 导出 → `npm run golden-set:merge -- ./export.csv` → `npm run golden-set:validate -- ./data/golden-set-merged.csv`

---

## 5. 目录地图

```
REVIEW.md
.github/workflows/ci.yml
.github/workflows/deploy-privacy.yml
backend/Dockerfile
docker-compose.yml
docs/14-production-deploy.md
extension/.env.production.example
extension/src/sites/momo.ts          # P1 占位
store/listing-zh-TW.md
scripts/package-extension.mjs
scripts/setup-github.sh
privacy/index.html
```

---

## 6. 验证命令

```bash
npm run build
npm run typecheck
npm run lint
npm run demo:e2e        # 需 dev:backend 或 CI 自启 API
npm run package:extension
```

---

## 7. Phase 1：momo

见 `extension/src/sites/momo.ts` 与 [extension/README.md](./extension/README.md)。

---

## 8. 请您优先处理的 3 项

1. **PA-API + Associates** — [13-pa-api-onboarding.md](./docs/13-pa-api-onboarding.md)
2. **GitHub 仓库 push + Pages 首次启用** — [12-github-pages-setup.md](./docs/12-github-pages-setup.md) 或 `scripts/setup-github.sh`
3. **Golden Set 实页** — 扩展浏览 ≥20 个 PChome SKU，验证 85% 闸门

完整清单：[docs/BLOCKERS-FOR-USER.md](./docs/BLOCKERS-FOR-USER.md)

---

**仓库路径**：`/Users/stevenchen0110/Desktop/vs$`  
**最后整理**：2026-06-04（agent 全量收尾）
