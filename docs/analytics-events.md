# 分析事件 schema

扩展 → `POST /v1/events`（单条或 `{ "events": [...] }` 批次，最多 50 条）。**禁止 PII**；GTIN 仅传 `gtin_hash`（SHA-256 hex）。

## 事件名称

| name | 触发时机 | 建议字段 |
|------|----------|----------|
| `card_shown` | 显示完整比价卡片（gtin_exact） | `source_site`, `product_id`, `gtin_hash`, `match_level` |
| `affiliate_click` | 用户点击「在日本 Amazon 查看」 | `source_site`, `gtin_hash` |
| `feedback_submitted` | 用户提交反馈（若 UI 接通） | `source_site`, `issue_type` |
| `gtin_miss` | 页面无有效 GTIN | `source_site`, `product_id` |
| `gtin_ambiguous` | 多 GTIN 冲突 | `source_site`, `product_id` |
| `match_no_asin` | 有 GTIN 但无 JP ASIN/价格 | `source_site`, `product_id`, `gtin_hash` |
| `match_error` | API/网络错误 | `source_site`, `product_id` |
| `api_match` | 非 gtin_exact 的 API 结果 | `match_level`, `gtin_hash` |

## 请求示例

```json
{
  "name": "card_shown",
  "ts": "2026-06-04T12:00:00.000Z",
  "source_site": "pchome",
  "product_id": "DHAEKW-1900K0FSY",
  "gtin_hash": "a1b2…",
  "match_level": "gtin_exact"
}
```

## 后端持久化

- 路径：`data/events/events.jsonl`（gitignore）
- 开发：`NODE_ENV !== production` 时仅 `logDebug`，不落盘；生产落盘。强制开发落盘：`EVENTS_PERSIST=true`
- 轮转：后续可接 logrotate / 按日分文件（P1）

## 隐私

见 `docs/privacy-policy.md`。本地开发 API 为 localhost 时，扩展仅在控制台 `debug` 打印事件，仍可选 POST 供联调。
