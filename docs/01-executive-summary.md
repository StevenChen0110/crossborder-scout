# 01 — 执行摘要

## 产品一句话

**CrossBorder Scout** 是台湾用户在日本 Amazon 与本地电商（PChome / momo 等）之间，以 **GTIN/JAN 条码精确配对** 做跨境 3C / 智慧家电比价与风险提示的 Chrome 扩展——先建立信任，再扩大覆盖。

---

## 要解决的问题

| 痛点 | 现状 | 我们的做法 |
|------|------|------------|
| 不知道日本同款是否更便宜 | 手动搜 ASIN、比汇率、猜型号 | 商品页一键显示 JP Amazon 对照价（GTIN 匹配） |
| 买错电压 / 插头 | 资讯分散在规格小字 | 110V vs 100V 规则警告（Phase 0 起） |
| 平輸保固焦虑 | 论坛碎片化经验 | 结构化「台湾保固 / 日本保固 / 平輸」提示 |
| 不信任「模糊配对」 | 比价站常错配不同容量 | **仅 GTIN 精确匹配**，宁可无结果也不乱配 |

---

## 战略原则

1. **Trust > Coverage > AI cleverness** — 错配一次，用户永久卸载。
2. **Phase 0–1：零模糊匹配** — 不做型号 fuzzy、不用 LLM 猜规格。
3. **Phase 2 才引入 AI** — 且必须异步、规则优先、可关闭。
4. **合规先行** — 联盟揭露、个人资料最小化、PA-API 条款遵守。

---

## 分阶段交付

```mermaid
flowchart LR
  P0[Phase 0<br/>单站+PA-API+规则警告] --> P1[Phase 1<br/>双站+快取+回馈+联盟]
  P1 --> P2[Phase 2<br/>可选AI规格比对]
```

| 阶段 | 时间建议 | 交付物 | 成功标准（示例） |
|------|----------|--------|------------------|
| Phase 0 | 月 1–2 | Chrome MV3 扩展、1 台湾站、后端 GTIN 查询、规则警告 UI | Golden Set 精确匹配率 ≥85%；D7 留存 ≥15%（早期样本） |
| Phase 1 | 月 3–4 | 第二站、CDN/快取、错误回报、联盟连结与揭露 | 周活用户 5k；匹配失败回馈闭环 <48h 处理 |
| Phase 2 | 月 5+ | 异步 AI 规格摘要（可选）、A/B 开关 | AI 采纳率可测；人工抽检错配率 <2% |

---

## 商业模式（摘要）

- **Phase 0–1 主收入**：日本 Amazon **联盟行销**（Associates）+ 未来台湾站联盟（需各站政策确认）。
- **Phase 1+ 可选**：进阶提醒（价格追踪、历史低价）— **免费核心 + 付费增值**，定价见 [02-business-model.md](./02-business-model.md)。
- **长期**：转运伙伴（Buyandship 类）引荐分润 — 需独立协议，不捆绑默认跳转。

---

## 竞争定位（摘要）

- **非** 全品类比价（慢慢买 / BigGo 主场在台湾全站）。
- **是** 「台湾页 → 日本同款 GTIN 对照」的 **垂直跨境 3C 决策助手**。
- 护城河：**GTIN 数据管线 + 台湾用户信任 + 规则式合规提示 + 扩展场景嵌入**。

详见 [06-competitive-analysis.md](./06-competitive-analysis.md)。

---

## 首月关键决策（已拍板 vs 待验证）

| 决策 | 状态 | 下一步 |
|------|------|--------|
| Phase 0 台湾站选 **PChome** 或 **momo** | 待 PM+Data 周会拍板 | 比较两站 GTIN 栏位完整率（抽样 200 SKU） |
| 仅 PA-API，不做爬虫 | 已拍板 | 申请 Associates + PA-API 凭证，Legal 审阅条款 |
| 无 LLM Phase 0–1 | 已拍板 | 规则表由 PM+Legal 维护 v0.1 |
| 扩展 Manifest V3 | 已拍板 | Extension eng 搭骨架 Week 1 |

---

## 资源与团队

最小可行编制：**PM 0.5–1 FTE、Extension 1、Backend 1、Matching/Data 0.5、Design 0.25、Legal/QA 按需**。

首月周里程碑见 [07-team-roles-and-delivery-plan.md](./07-team-roles-and-delivery-plan.md)。

---

## 三大风险（高管层）

| 风险 | 影响 | 缓解 |
|------|------|------|
| GTIN 缺失率高 | 覆盖低、用户失望 | 透明显示「无条码无法比对」+ 回馈补录流程 |
| PA-API / 联盟政策变更 | 收入与数据中断 | 多数据源评估（Phase 2 前完成备选方案调研） |
| 错配导致退货/纠纷 | 品牌毁灭 | GTIN-only + Golden Set 门禁 + 人工抽检 |

完整风险登记见 [09-metrics-risks-and-compliance.md](./09-metrics-risks-and-compliance.md)。

---

## 相关文档

- 需求：[05-requirements-analysis.md](./05-requirements-analysis.md)
- PRD：[PRD-conservative-mvp.md](./PRD-conservative-mvp.md)
- GTM：[08-go-to-market-and-commercialization.md](./08-go-to-market-and-commercialization.md)
