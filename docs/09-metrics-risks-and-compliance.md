# 09 — 指标、风险与合规

## 北极星指标

**每周「可信任匹配浏览」数（Trusted Match Views, TMV）**

```
TMV = 在台湾商品页上，GTIN 精确匹配成功且用户停留侧边栏 ≥3 秒的会话数
```

选择理由：同时衡量 **覆盖（有 GTIN）**、**准确（exact match）**、**价值（用户真的看）**。

---

## KPI 体系

### 产品

| 指标 | 定义 | P0 目标 | P1 目标 | 量测 |
|------|------|---------|---------|------|
| GTIN 解析率 | 有 GTIN 的 SKU 中成功解析比例 | ≥90% | ≥92% | 事件 + 抽样 |
| 精确匹配率 | Golden Set 中 expected=match 且系统 match | ≥85% | ≥90% | 双周批测 |
| 误配率 | 用户回报「错配」/ TMV | <0.5% | <0.3% | 工单 |
| 侧边栏 p75 加载 | 首次有意义绘制 | <2s | <1.5s | RUM |
| 匹配失败说明点击率 | 用户点「为什么没有结果」 | — | ≥10% | 事件 |

### 增长

| 指标 | P0 | P1 |
|------|----|----|
| 安装量 | 1,000 | 15,000 |
| D7 留存 | 15% | 20% |
| MAU | 800 | 10,000 |
| 联盟点击 / TMV | 12% | 15% |
| 商店评分 | ≥4.0 | ≥4.3 |

### 商业

| 指标 | P0 | P1 |
|------|----|----|
| 联盟月收入 | 证明首笔 | ≥NT$15k |
| Premium 转化率 | — | waitlist→付费 ≥5% |
| ARPU（混合） | — | ≥NT$12 |

### 运营

| 指标 | 目标 |
|------|------|
| 回馈首次回覆 | <48h |
| PA-API 429 次数 | <50/日（P1） |
| 快取命中率 | ≥70%（P1） |

---

## 事件埋点 schema（最小集）

| 事件名 | 属性 |
|--------|------|
| `extension_installed` | version |
| `page_detected` | platform, has_gtin |
| `gtin_extracted` | gtin_hash, source |
| `lookup_result` | status: match \| no_asin \| ambiguous \| error |
| `sidebar_view` | duration_ms |
| `affiliate_click` | asin, platform |
| `warning_shown` | rule_id |
| `feedback_submitted` | type |

**隐私**：GTIN 送后端用 SHA-256(salt+gtin) 可选；隐私权政策须披露。

---

## 风险登记册

| ID | 风险 | 概率 | 影响 | 缓解 | 负责人 | 触发动作 |
|----|------|------|------|------|--------|----------|
| R01 | GTIN 在台湾站缺失率高 | 高 | 高 | 诚实 UI + 双站选择 + 回馈 | Data | 解析率 <60% 暂停扩站 |
| R02 | PA-API 配额/停权 | 中 | 高 | 快取、降频、备选调研 | Backend | 429>100/日 启动预案 |
| R03 | 错配导致客诉 | 低 | 极高 | GTIN-only、Golden Set | Data | 误配率>0.5% 停新功能 |
| R04 | Chrome 商店驳回 | 中 | 中 | 隐私+单一用途说明 | Legal | 驳回 72h 内修订重送 |
| R05 | 联盟政策违规 | 中 | 高 | Legal 审阅文案 | Legal | 任何「保证最低价」文案 |
| R06 | 台湾站 DOM 变更 | 高 | 中 | 监控 + 快速热修 | Extension | 解析率降 10% 告警 |
| R07 | 汇率误导 | 中 | 中 | 标注来源时间 | Backend | 用户回报即修正 |
| R08 | 竞品复制 | 中 | 中 | 数据+信任护城河 | PM | — |
| R09 | 个人资料法违规 | 低 | 高 | 最小收集、DPA | Legal | 上线前法审 |
| R10 | Premium 无人付费 | 中 | 中 | 延后、专注联盟 | PM | WTP<NT$79 |

---

## 法务与合规清单

### 台湾法域

| # | 项目 | 状态动作 | 负责 |
|---|------|----------|------|
| L01 | 个人资料保护法告知 | 隐私权政策 v1 上线 | Legal |
| L02 | .cookie / 本地存储说明 | 扩展弹窗首次说明 | Extension |
| L03 | 电子商务标示（价格） | 「参考价、未含运税」 | PM |
| L04 | 公平交易（不实广告） | 禁用绝对化用语审查 | Legal |
| L05 | 消费者保护法风险提示 | 电压/保固免责 | Legal |
| L06 | 发票（Premium） | 电子发票串接 | PM P1 |

### 日本 / 跨境

| # | 项目 | 动作 |
|---|------|------|
| L07 | 日本 Amazon Associates 条款 | 英文条款逐条对照 checklist |
| L08 | PA-API License | 仅 API 数据，禁止爬虫混用 |
| L09 | 进口/电压免责声明 | 「最终责任在用户」 |

### 平台

| # | 项目 | 动作 |
|---|------|------|
| L10 | Chrome Web Store 政策 | 单一用途描述、权限最小化 |
| L11 | 台湾电商 robots/ToS | 解析前法务读 ToS；优先官方 API 洽谈 |

### 联盟揭露（强制 UI）

```
本站使用联盟行销连结，您的购买可能让我们获得分润，不影响您支付的金额。
```

---

## 数据治理

| 原则 | 实施 |
|------|------|
| 最小必要 | 不收集姓名；Email 仅 Premium 自愿提供 |
| 留存 | 事件 90 天；工单 2 年 |
| 删除 | 信箱 support@ 受理删除请求，14 天内完成 |
| 跨境传输 | 若后端在 AWS 东京，隐私权政策载明 |

---

## 合规审查节奏

| 时点 | 活动 |
|------|------|
| P0 W2 | 隐私权、Associates 草案 |
| P0 W6 | 上线前法审签字 |
| P1 W1 | Premium 付款与发票 |
| 每季 | 规则表与文案复检 |

---

## 仪表板（建议工具）

| 工具 | 用途 |
|------|------|
| GA4 | 漏斗、留存 |
| PostHog / Amplitude（二选一） | 事件、功能旗标 |
| Grafana | API 延迟、429 |
| Notion | 风险登记、工单 |

**下一步 W2**：PM 选定分析栈并建立 TMV 仪表板模板。

---

## 相关文档

- [05-requirements-analysis.md](./05-requirements-analysis.md)
- [07-team-roles-and-delivery-plan.md](./07-team-roles-and-delivery-plan.md)
- [08-go-to-market-and-commercialization.md](./08-go-to-market-and-commercialization.md)
