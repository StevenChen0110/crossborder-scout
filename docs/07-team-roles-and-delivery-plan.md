# 07 — 团队角色与交付计划

## 组织角色

| 角色 | FTE 建议 | 核心职责 |
|------|----------|----------|
| **PM** | 0.5–1 | 路线图、需求优先级、规则表、对外合作、验收 |
| **Extension 工程** | 1 | Chrome MV3、DOM 解析、侧边栏、事件埋点 |
| **Backend 工程** | 1 | API、PA-API 整合、快取、鉴权、部署 |
| **Matching / Data** | 0.5 | GTIN 索引、Golden Set、准确度报表 |
| **Design** | 0.25 | 侧边栏 UX、商店素材、揭露 UI |
| **Legal / QA** | 按需 | 隐私权、联盟条款、测试案例、商店审核 |

---

## RACI 矩阵（Phase 0–1 关键活动）

| 活动 | PM | Extension | Backend | Data | Design | Legal/QA |
|------|:--:|:---------:|:-------:|:----:|:------:|:--------:|
| P0 台湾站选择 | **A** | C | C | **R** | I | I |
| GTIN 解析器 | A | **R** | I | C | I | C |
| GTIN→ASIN 索引 | A | I | **R** | **R** | I | I |
| PA-API 整合 | A | I | **R** | C | I | C |
| 规则警告表 v0.1 | **R** | C | C | I | C | **A** |
| 侧边栏 UI | A | **R** | I | I | **R** | C |
| 隐私权 / 联盟揭露 | A | C | C | I | C | **R** |
| Golden Set 维护 | A | I | C | **R** | I | C |
| Chrome 商店上架 | **A** | **R** | C | I | **R** | **R** |
| 第二站接入 (P1) | **A** | **R** | C | **R** | C | C |
| 快取层 (P1) | A | I | **R** | C | I | I |
| 回馈工单 (P1) | **R** | C | **R** | **R** | I | I |

**R** = Responsible · **A** = Accountable · **C** = Consulted · **I** = Informed

---

## 阶段交付物

### Phase 0（Week 1–8）

| 交付物 | 负责人 | 完成定义 |
|--------|--------|----------|
| 技术架构文档 | Backend | API 契约 + 序列图评审通过 |
| 扩展骨架 MV3 | Extension | 可加载空白侧边栏 |
| GTIN 解析 v1（单站） | Extension + Data | 抽样 50 SKU 解析成功 |
| 后端 lookup API | Backend | Postman 集合绿灯 |
| PA-API 价格通路 | Backend | 10 ASIN 稳定回价 |
| 规则引擎 v0.1 | PM + Backend | 20 条规则单元测试 |
| Golden Set v0.1（n≥100） | Data | 模板 CSV 填满 100 笔 |
| 商店素材 v1 | Design | 截图 1280×800 ×5 |
| 隐私权政策 v1 | Legal | 上线 URL |

### Phase 1（Week 9–16）

| 交付物 | 负责人 |
|--------|--------|
| 第二站解析器 | Extension |
| Redis 快取 + TTL 策略 | Backend |
| 回馈 CMS / 邮件模板 | PM + Backend |
| Premium waitlist + 问卷 | PM |
| 分析仪表板 v1 | PM + Backend |

---

## 首月周里程碑（Week 1–4）

### Week 1 — 奠基

| 日 | 里程碑 | Owner | 产出 |
|----|--------|-------|------|
| W1D1 | 项目启动、仓库与 CI | Backend | monorepo、lint、dev 环境 |
| W1D2 | P0 站决策会议 | PM + Data | 决策纪录（PChome vs momo GTIN 率） |
| W1D3 | 扩展 Hello World 侧边栏 | Extension | 可 sideload |
| W1D4 | API 契约 v0 | Backend + PM | OpenAPI draft |
| W1D5 | 规则表框架 | PM | 品类×电压 矩阵草案 |

**周出口**：开发环境全员可跑；P0 站已选定。

### Week 2 — 数据通路

| 里程碑 | Owner |
|--------|-------|
| Associates + PA-API 申请送出 | PM |
| GTIN 解析器 20 SKU 手动验证 | Extension + Data |
| lookup API 可返回 mock ASIN | Backend |
| 侧边栏 wireframe 定稿 | Design |
| 隐私权政策初稿 | Legal |

**周出口**：端到端 mock 演示（假数据）。

### Week 3 — 整合

| 里程碑 | Owner |
|--------|-------|
| PA-API 真实价格接通 | Backend |
| 单站 DOM 解析 ≥80%（有 GTIN 样本） | Extension |
| 规则引擎 10 条上线 | Backend |
| Golden Set 50 笔 | Data |
| 事件埋点 schema | PM + Extension |

**周出口**：内部 dogfood 可用。

### Week 4 — 硬化

| 里程碑 | Owner |
|--------|-------|
| Golden Set 100 笔；匹配率报告 | Data |
| p75 加载 <2s 达标或列出瓶颈 | Extension + Backend |
| 联盟揭露 UI 100% 覆盖 | Design + Extension |
| QA 测试用例 30 条执行 | Legal/QA |
| Chrome 商店送审包 | Extension + Design |

**周出口**：提交 Web Store 审核（或封闭测试）。

---

## 沟通节奏

| 会议 | 频率 | 参与者 | 产出 |
|------|------|--------|------|
| Daily standup | 每日 15m | 全体研发 | 阻塞项 |
| 准确度评审 | 双周 | PM + Data | Golden Set 报告 |
| 合规检查 | 月 | PM + Legal | 风险更新 |
| 演示 | 每周末 | 全体 | 可录屏 demo |

---

## 招聘 / 外包缺口

| 缺口 | 何时需要 | 行动 |
|------|----------|------|
| 法规律师（台湾+日本消费） | W2 | 外包 8 小时审阅隐私与联盟 |
| 3C 社区运营 | P1 W1 | 兼职或 PM 兼 0.2 FTE |
| 客服回馈 | P1 | 先用 PM + Data 轮值 |

---

## 相关文档

- [05-requirements-analysis.md](./05-requirements-analysis.md)
- [09-metrics-risks-and-compliance.md](./09-metrics-risks-and-compliance.md)
