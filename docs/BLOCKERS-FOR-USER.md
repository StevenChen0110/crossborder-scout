# 需用户决策 / 提供的阻塞项（精简）

代码与 CI 已就绪；以下 **仅您能完成**。

## 必做（阻塞真价与上架）

| # | 项 | 动作 |
|---|-----|------|
| 1 | **PA-API** | [13-pa-api-onboarding.md](./13-pa-api-onboarding.md) → `backend/.env` → `npm run test:pa-api` |
| 2 | **GitHub** | `git init` / push → 启用 Pages（[12-github-pages-setup.md](./12-github-pages-setup.md)）或 `bash scripts/setup-github.sh` |
| 3 | **Golden Set 85%** | 用扩展浏览 ≥20 个真实 PChome SKU → 导出 → `npm run golden-set:merge` → `golden-set:validate` |
| 4 | **生产 API** | [14-production-deploy.md](./14-production-deploy.md) + 扩展 `API_BASE_URL` / `.env.production` |
| 5 | **EXTENSION_ID** | 上架后写入后端 CORS |
| 6 | **Chrome 商店** | `npm run package:extension` + `store/listing-zh-TW.md` + 截图 → 送审 |

## 已锁定（无需再议）

- GitHub Pages：`https://stevenchen0110.github.io/crossborder-scout/`
- Phase 0：**仅 PChome**；mock 仅 `MOCK_MODE` 或 `X-Mock-Mode`
- momo：**P1**（`extension/src/sites/momo.ts`）

## 可选（不阻塞 Phase 0）

- 法务审定 `privacy/index.html`
- 反馈信箱 `mailto:` 改为真实地址
- momo URL 清单与 manifest 恢复（P1）

## 已验证（无需密钥）

```bash
npm run build && npm run typecheck && npm run lint && npm run demo:e2e
```

---

**更新**：2026-06-04
