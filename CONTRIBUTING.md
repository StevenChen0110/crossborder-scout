# Contributing

感谢关注 CrossBorder Scout。

## 开发

```bash
npm install
npm run build
npm run typecheck
npm run lint
```

本地 API：`cp backend/.env.example backend/.env` → `npm run dev:backend`

E2E（mock header，无需 PA-API）：`npm run demo:e2e`

## 原则

- Phase 0：**PChome only**；真实价格仅 PA-API；mock 仅 `MOCK_MODE` 或 `X-Mock-Mode`
- 小 PR、附 `npm run build && typecheck && lint` 通过说明

## 文档

从 [REVIEW.md](./REVIEW.md) 与 [docs/BLOCKERS-FOR-USER.md](./docs/BLOCKERS-FOR-USER.md) 开始。
