# PRD — CrossBorder Scout 保守型 MVP

| 字段 | 内容 |
|------|------|
| 文档版本 | v1.0 |
| 日期 | 2026-06-04 |
| 状态 | 待开发 |
| 产品负责人 | PM |
| 原则 | **Trust > Coverage > AI cleverness** |

---

## 1. 背景与问题

台湾消费者在 **PChome、momo** 等站研究 3C / 智慧家电时，常考虑 **日本 Amazon** 购回，但面临：

1. **同款难确认** — 型号后缀、容量、颜色易混。
2. **比价耗时** — 手动搜 JAN、换算日圆、估算运费。
3. **风险难评估** — 100V vs 110V、平輸保固、进口对原厂保固影响。

现有比价工具（慢慢买、BigGo）擅长 **台湾全网低价**，不解决 **跨境同款可验证性**。

---

## 2. 目标与非目标

### 2.1 目标（MVP）

| # | 目标 | 量测 |
|---|------|------|
| G1 | 在单一台湾站商品页，以 GTIN 显示日本 Amazon 对照 | Golden Set 匹配率 ≥85% |
| G2 | 用户 3 秒内理解「能否比价、为何不能」 | 侧边栏 p75 <2s |
| G3 | 规则式电压/保固/平輸提示 | 规则覆盖率 100%（匹配成功场景） |
| G4 | 合规联盟导流 | 100% 价格场景含揭露 |

### 2.2 非目标（MVP 明确不做）

- 模糊型号匹配、LLM 猜规格
- 虾皮、Yahoo 拍卖
- 运费/关税自动估算（仅文字免责）
- 用户帐号体系（可选 P1）
- iOS / Safari
- 爬虫亚马逊网页

---

## 3. 用户与场景

**主要用户**：精明跨境族（见 [03-target-audience-and-personas.md](./03-target-audience-and-personas.md)）

**核心场景**：S1 台湾商品页即时对照、S2 匹配失败、S3 电压保固（见 [04-use-scenarios-and-journeys.md](./04-use-scenarios-and-journeys.md)）

---

## 4. 分阶段范围

### Phase 0（本 PRD 主体 — Conservative MVP）

| 包含 | 不包含 |
|------|--------|
| Chrome MV3 扩展 | 第二台湾站 |
| **1** 个台湾站（PChome 或 momo，W1 选定） | 价格追踪 |
| GTIN 解析 + exact match | 用户登入 |
| 后端 lookup + PA-API 价格 | AI 摘要 |
| 规则警告 UI | 转运深度整合 |
| 联盟连结 + 揭露 | |

### Phase 1

第二站、快取、回馈、Premium 试点、完整分析。

### Phase 2

可选 AI 规格比对、转运 MOU、B2B API。

---

## 5. 功能规格

### 5.1 扩展 — 页面侦测与解析

| 项 | 规格 |
|----|------|
| 支援 URL | `24h.pchome.com.tw/prod/...` **或** `momo.com.tw/goods/...`（二选一） |
| 触发 | `document_idle` content script |
| GTIN 来源优先级 | ① JSON-LD `gtin13`/`gtin` ② 规格区 regex `國際條碼|GTIN|EAN|JAN` ③ `meta` |
| 多值冲突 | 显示 `ambiguous`，**不展示价格** |
| 无 GTIN | 显示 `no_gtin` 模板文案 |

### 5.2 扩展 — 侧边栏 UI

```
┌─────────────────────────────┐
│ CrossBorder Scout      [×]  │
├─────────────────────────────┤
│ ● GTIN 一致 ✓ 4901234...    │  ← 或灰色「无法比对」
│ 日本 Amazon 参考价           │
│ ¥12,800  (约 NT$2,750)      │
│ 更新：2026-06-04 14:32      │
│ ⚠ 100V 产品，台湾 110V ...   │  ← 规则引擎
│ ⚠ 平輸商品可能无台湾保固     │
├─────────────────────────────┤
│ [ 在日本 Amazon 查看 ]       │  ← 联盟链
│ 未含运费、关税；价格仅供参考  │
│ 本站含联盟行销连结           │
└─────────────────────────────┘
```

| 状态 | 显示 |
|------|------|
| `loading` | Skeleton |
| `match` | 价 + 警告 + CTA |
| `no_asin` | 说明 + 「回报」连结（邮件） |
| `no_gtin` | 教育文案 |
| `ambiguous` | 冲突说明 |
| `error` | 重试按钮 |

### 5.3 后端 API

**`POST /v1/lookup`**

```json
// Request
{
  "gtin": "4901234567890",
  "tw_platform": "pchome",
  "tw_url_hash": "sha256..."
}

// Response 200
{
  "status": "match",
  "jp_asin": "B0XXXX",
  "title": "...",
  "price_jpy": 12800,
  "price_updated_at": "2026-06-04T06:32:00Z",
  "warnings": [
    { "code": "VOLTAGE_100V", "severity": "warn", "message": "..." }
  ],
  "affiliate_url": "https://www.amazon.co.jp/dp/...?tag=..."
}
```

| status | 含义 |
|--------|------|
| `match` | 唯一 ASIN |
| `no_asin` | 索引无映射 |
| `ambiguous` | 多 ASIN |

**非功能**：p95 延迟 <800ms；限流 60 req/min/IP。

### 5.4 匹配逻辑（Data）

```
IF gtin 格式无效 → no_gtin（客户端拦截）
ELSE IF index[gtin] 为空 → no_asin
ELSE IF index[gtin].length > 1 → ambiguous
ELSE → match（取唯一 asin）
```

- 索引来源：PA-API _catalog_ + 人工校正 Golden Set
- **禁止**：标题相似度、型号编辑距离

### 5.5 规则引擎（无 LLM）

| 输入字段 | 示例规则 |
|----------|----------|
| `voltage_tw`, `voltage_jp` | 110 vs 100 → `VOLTAGE_100V` |
| `parallel_import_flag` | true → `PARALLEL_IMPORT` |
| `category` | 吹风机、变压器品类表 |

规则表由 PM 维护 CSV → Backend 编译 JSON，**版本号**随响应返回 `rules_version`。

### 5.6 联盟

- 所有 `affiliate_url` 由后端生成，扩展不得自行拼接 tag。
- 点击事件：`affiliate_click`。

---

## 6. 数据与准确度

| 项 | 要求 |
|----|------|
| Golden Set | ≥100 笔，见 [data/golden-set-template.csv](./data/golden-set-template.csv) |
| 发布门禁 | 精确匹配率 ≥85% 才上架 |
| 双周回归 | Data 出报告，PM 签字 |

---

## 7. 隐私与安全

- 扩展 permissions：`storage`, `activeTab`, host permissions 仅目标台湾站 + 自家 API。
- 不传 PII；可选匿名 `install_id` UUID。
- API Key 仅服务器；CORS 限制扩展 ID。

---

## 8. 依赖

| 依赖 | 负责 | 截止 |
|------|------|------|
| Amazon Associates + PA-API | PM | W2 申请 |
| P0 站 GTIN 抽样 | Data | W1 |
| 隐私权政策 URL | Legal | W6 |
| Chrome 开发者账号 | Extension | W1 |

---

## 9. 验收标准（Phase 0 发布）

- [ ] 100 笔 Golden Set 自动化测试通过 ≥85%
- [ ] 30 条手动 QA 案例通过
- [ ] 联盟揭露在所有 `match` UI 出现
- [ ] 误配已知问题 = 0（开放严重 bug）
- [ ] 隐私权政策连结于商店页与扩展内
- [ ] p75 加载 <2s（台湾网络抽样 20 次）

---

## 10. 时程（对齐首月）

| 周 | 交付 |
|----|------|
| W1 | 站点的选定、骨架、API 契约 |
| W2 | Mock E2E、Associates 申请 |
| W3 | 真实 PA-API、解析器、规则 10 条 |
| W4 | Golden 100、送审、Dogfood |

详见 [07-team-roles-and-delivery-plan.md](./07-team-roles-and-delivery-plan.md)。

---

## 11. 开放问题（含下一步）

| 问题 | 决策者 | 下一步 |
|------|--------|--------|
| PChome vs momo | PM + Data | W1D2 完成 200 SKU GTIN 率比较表 |
| 汇率 API 选型 | Backend | W2 试接央行/ExchangeRate-API |
| 域名与客服信箱 | PM | W2 注册域名并设定转发 |

---

## 12. 附录 — 规则文案示例

| code | message（繁中） |
|------|-----------------|
| `VOLTAGE_100V` | 此商品在日本为 100V，台湾电压 110V 通常可用，请确认插头型式与说明书。 |
| `PARALLEL_IMPORT` | 此商品可能为平行进口，台湾原厂保固可能不适用。 |
| `NO_WARRANTY_TW` | 日本购回可能无法享有台湾原厂保修，维修请自理。 |

---

## 相关文档

- [05-requirements-analysis.md](./05-requirements-analysis.md)
- [01-executive-summary.md](./01-executive-summary.md)
- [README.md](./README.md)
