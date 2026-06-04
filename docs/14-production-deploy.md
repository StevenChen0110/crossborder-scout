# 14 — 生产后端部署（中文）

Phase 0 仅需部署 **Express API**（`backend/`）。扩展通过 `apiBaseUrl` 指向 HTTPS 端点。

## 环境变量（必填 / 建议）

复制 `backend/.env.example` → `backend/.env`（或平台 Secret）：

| 变量 | 说明 |
|------|------|
| `MOCK_MODE` | 生产 **必须** `false` |
| `AMAZON_ACCESS_KEY` / `SECRET` / `PARTNER_TAG` | PA-API（见 [13-pa-api-onboarding.md](./13-pa-api-onboarding.md)） |
| `AMAZON_AFFILIATE_TAG` | 联盟链接 tag |
| `EXTENSION_ID` | Chrome 上架后从 `chrome://extensions` 复制，用于 CORS |
| `CORS_ORIGINS` | 可选，逗号分隔额外来源 |
| `NODE_ENV` | `production` |
| `PORT` | 平台注入或 `3000` |

未配置 PA-API 时 API 返回 `api_unconfigured`，**不会**向用户返回虚构日元。

## Docker（本地 / 任意 VPS）

```bash
cp backend/.env.example backend/.env
# 编辑 backend/.env
docker compose up --build -d
curl -s http://localhost:3000/v1/health | jq .
```

仅构建 API 镜像：`docker build -f backend/Dockerfile -t crossborder-scout-api .`

## Railway

1. New Project → Deploy from GitHub repo `crossborder-scout`
2. Root Directory：仓库根目录；Dockerfile Path：`backend/Dockerfile`
3. Variables：粘贴 `.env` 中生产项（勿提交密钥到 git）
4. 生成 HTTPS 域名，例如 `https://crossborder-scout-api.up.railway.app`
5. 扩展 `extension/.env.production`：`VITE_API_BASE_URL` / 构建注入 → 见 `extension/.env.production.example`

## Fly.io

```bash
fly launch --dockerfile backend/Dockerfile --no-deploy
fly secrets set MOCK_MODE=false AMAZON_ACCESS_KEY=... EXTENSION_ID=...
fly deploy
```

健康检查路径：`GET /v1/health`

## Vercel（备选 — Serverless）

本仓库默认 **长驻 Node + Docker**；若改用 Vercel：

- 将 `backend/src/index.ts` 适配为 Serverless Handler（需单独 PR）
- 或使用 Vercel **容器** / 外部 Railway 托管 API，扩展只改 `apiBaseUrl`

推荐 Phase 0：**Railway / Fly + Docker**，改动最小。

## HTTPS 与 CORS

1. 生产 API 必须 **HTTPS**
2. 扩展 `host_permissions` 需包含生产 API 源（上架前在 `manifest.json` 加入，例如 `https://api.yourdomain.com/*`）
3. 后端 `EXTENSION_ID`：Chrome 固定扩展 ID，与 `buildCorsOptions()` 白名单对齐
4. 本地开发已允许 `localhost:3000`

## 扩展生产构建

```bash
# 配置生产 API（示例）
cp extension/.env.production.example extension/.env.production
# 编辑 apiBaseUrl
npm run build:extension
npm run package:extension   # → dist/crossborder-scout-extension.zip
```

上架后把 **EXTENSION_ID** 写回后端 `.env` 并重新部署。

## 检查清单

- [ ] `MOCK_MODE=false`
- [ ] PA-API 三密钥 + `npm run test:pa-api` 通过
- [ ] HTTPS 健康检查 200
- [ ] 扩展 popup / 存储中的 `apiBaseUrl` 指向生产
- [ ] CORS：`EXTENSION_ID` 已配置
- [ ] GitHub Pages 隐私/主页 URL 可访问（商店必填）

**相关**：[BLOCKERS-FOR-USER.md](./BLOCKERS-FOR-USER.md) · [REVIEW.md](../REVIEW.md)
