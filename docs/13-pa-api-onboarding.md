# Amazon PA-API 上架指引（日本 Associates）

> 没有完成本流程时，扩展**不会**显示虚构日元价格，而会提示「尚無法取得日本官方價格」。

## 总览

```mermaid
flowchart LR
  A[注册 Associates JP] --> B[完成 3 笔合格销售]
  B --> C[申请 PA-API 密钥]
  C --> D[填入 backend/.env]
  D --> E[npm run test:pa-api]
  E --> F[生产 API + 扩展真价]
```

## 步骤 1：注册 Amazon アソシエイト（日本）

1. 打开 [Amazon アソシエイト（日本）](https://affiliate.amazon.co.jp/)
2. 使用可收款、可完成销售的账号注册
3. 记录您的 **Partner Tag**（形如 `yourname-22`），后续需与链接 `tag=` 一致

## 步骤 2：完成 3 笔合格销售

Amazon 政策要求新 Associates 账号在 **180 天内完成至少 3 笔合格销售** 后，才会开通 Product Advertising API。

- 「合格」以 Associates 后台报表为准
- 未完成前：PA-API 调用会失败；本专案后端会回 `api_unconfigured` 或 PA-API 错误，**不会**用 mock 价格冒充真价

## 步骤 3：申请 PA-API 5.0 密钥

1. 登入 Associates 后台
2. 进入 **Tools → Product Advertising API**
3. 创建 **Access Key** / **Secret Key**
4. 确认 Marketplace 为 **www.amazon.co.jp**

## 步骤 4：填入 `backend/.env`

```bash
cp backend/.env.example backend/.env
```

必填（任选一组变量名即可，见 `.env.example`）：

```env
MOCK_MODE=false

AMAZON_ACCESS_KEY=你的_Access_Key
AMAZON_SECRET_KEY=你的_Secret_Key
AMAZON_PARTNER_TAG=你的_Partner_Tag
AMAZON_MARKETPLACE=www.amazon.co.jp

AMAZON_AFFILIATE_TAG=你的_Partner_Tag
```

**切勿**将 `.env` 提交到 git。

本地开发若需 mock 比价（fixture / demo），请**仅**在开发机设置：

```env
MOCK_MODE=true
```

或使用 `npm run demo:e2e`（自动带 `X-Mock-Mode: true`）。

## 步骤 5：验证

```bash
# 终端 A
npm run dev:backend

# 终端 B（项目根目录）
npm run test:pa-api
# 或指定 GTIN
npx tsx scripts/test-pa-api.ts 4548736091234
```

期望：

- `PA-API configured: true`
- `lookupByGtin` 回传真实 ASIN / 价格（视商品而定）
- `matchProduct` 在 **未** 设置 `MOCK_MODE` 且 **未** 送 `X-Mock-Mode` 时，`match_level` 为 `gtin_exact` 或 `no_match`（非 mock 标题）

## 步骤 6：生产部署

1. 将相同环境变量配置到生产 API（HTTPS）
2. 扩展 Popup 或同步存储中设置生产 `apiBaseUrl`
3. 上架后把 Chrome **扩展 ID** 写入后端 `EXTENSION_ID`（CORS）

## 故障对照

| 现象 | 可能原因 |
|------|----------|
| `api_unconfigured` | 未填金钥或 `MOCK_MODE` 未关且未配置 |
| PA-API HTTP 403 | 未满 3 笔销售、密钥错误、或账号未开通 |
| `no_match` | GTIN 在日本站无精确 EAN 对应 |
| 扩展仍显示 mock 价 | 后端误设 `MOCK_MODE=true`；检查 health 的 `mock_mode` |

## 相关文档

- [backend/README.md](../backend/README.md)
- [BLOCKERS-FOR-USER.md](./BLOCKERS-FOR-USER.md)
- [REVIEW.md](../REVIEW.md)

---

**最后更新**：2026-06-04
