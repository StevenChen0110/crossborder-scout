# 05 — 需求分析（MoSCoW × 分阶段）

## 需求编号规则

`CB-{阶段}-{类型}-{序号}` — 类型：F 功能 / NF 非功能 / C 合规

---

## Phase 0 — Must Have

### 功能需求

| ID | 需求 | 验收标准 | 负责 |
|----|------|----------|------|
| CB-P0-F-001 | Chrome MV3 扩展安装与更新 | 通过 Chrome Web Store 私有/公开审核清单 | Extension |
| CB-P0-F-002 | 支援单一台湾站商品页（PChome **或** momo） | URL 白名单匹配；解析成功率 ≥90%（有 GTIN 的 SKU） | Extension + Data |
| CB-P0-F-003 | 从页面解析 GTIN/EAN/JAN | 支援 JSON-LD `gtin13`、规格表关键字；冲突时 **不展示价** | Extension |
| CB-P0-F-004 | 后端 GTIN → JP ASIN 查询 | 仅 exact match；响应 p95 <800ms（冷查询） | Backend + Data |
| CB-P0-F-005 | PA-API 取价与商品标题 | 遵守 TPS；错误降级为快取或「暂时无法取得」 | Backend |
| CB-P0-F-006 | 侧边栏 UI：匹配状态、价格、连结 | 含联盟揭露与「未含运税」免责 | Design + Extension |
| CB-P0-F-007 | 规则式电压/保固/平輸警告 | 规则表 v0.1 ≥20 条品类；无 LLM | PM + Legal |
| CB-P0-F-008 | 点选开启日本 Amazon（联盟链） | 连结带 `tag`；新分页 | Extension |
| CB-P0-F-009 | 无 GTIN / 无匹配 状态页 | 文案固定模板；禁止 fuzzy | PM |

### 非功能需求

| ID | 需求 | 指标 |
|----|------|------|
| CB-P0-NF-001 | 效能 | 侧边栏首次有意义绘制 <2s（p75） |
| CB-P0-NF-002 | 可用性 | 关键路径无需登入 |
| CB-P0-NF-003 | 隐私 | 不上传完整浏览历史；仅传 GTIN+URL hash |
| CB-P0-NF-004 | 安全 | HTTPS only；API key 仅存后端 |
| CB-P0-NF-005 | 可观测 | 匹配率、错误率、PA-API 429 计数 |
| CB-P0-NF-006 | 准确度 | Golden Set 精确匹配率 ≥85% |

### 合规

| ID | 需求 |
|----|------|
| CB-P0-C-001 | 台湾个人资料保护法：隐私权政策 + 最小收集 |
| CB-P0-C-002 | 亚马逊 Associates 操作规范（揭露、禁止误导） |
| CB-P0-C-003 | 电子商务标示相关价格免责声明 |

---

## Phase 0 — Should Have

| ID | 需求 | 验收 |
|----|------|------|
| CB-P0-S-001 | 简易 onboarding（3 步） | 安装后 60 秒内完成教学 |
| CB-P0-S-002 | TWD 汇率显示 | 来源 ECB/央行 API，标注时间 |
| CB-P0-S-003 | 错误回报连结（邮件/form） | 无需登入即可提交 |

---

## Phase 0 — Won't Have（明确排除）

| 排除项 | 原因 |
|--------|------|
| 模糊型号匹配 | 违背 Trust 原则 |
| LLM 规格解读 | Phase 2 |
| 虾皮 / 拍卖 | GTIN 品质不稳定 |
| 后台爬虫亚马逊 | 合规风险 |
| 自动下单 / 购物车同步 | 范围外 |
| iOS Safari | 资源限制 |

---

## Phase 1 — Must Have

| ID | 需求 | 验收 |
|----|------|------|
| CB-P1-F-001 | 第二台湾电商站 | 与 P0 站 GTIN 逻辑一致 |
| CB-P1-F-002 | 服务端快取（GTIN→ASIN、价格） | 命中率 ≥70%；TTL 可配置 |
| CB-P1-F-003 | 用户回馈表单 + 工单流程 | 48h 首次回覆 SLA |
| CB-P1-F-004 | 联盟行销揭露（固定 UI） | 100% 展示价场景含揭露 |
| CB-P1-F-005 | 基础分析事件 | 安装、匹配成功、点击、失败原因 |
| CB-P1-F-006 | 版本更新提示 | Chrome 内建更新即可 |

### Phase 1 — Should

| ID | 需求 |
|----|------|
| CB-P1-S-001 | 价格追踪（Premium 试点） |
| CB-P1-S-002 | 台湾站联盟链（若合规） |
| CB-P1-S-003 | LINE 通知（OAuth 绑定） |

### Phase 1 — Could

| ID | 需求 |
|----|------|
| CB-P1-C-001 | 使用者帐号（Email magic link） |
| CB-P1-C-002 | 分享「比价结果」图片卡 |

---

## Phase 2 — Could / 评估项

| ID | 需求 | 前提 |
|----|------|------|
| CB-P2-F-001 | 异步 AI 规格差异摘要 | Golden Set ≥92%；人工抽检 |
| CB-P2-F-002 | 转运伙伴深度连结 | 独立 MOU + 揭露 |
| CB-P2-F-003 | 代购 Pro API / 汇出 | 付费订户 ≥500 |
| CB-P2-F-004 | 虾皮试点 | GTIN 率 ≥50% 抽样 |

---

## 非功能需求（跨阶段）

| 类别 | P0 | P1 | P2 |
|------|----|----|-----|
| 可用性 SLA（API） | 99% | 99.5% | 99.5% |
| RPO/RTO | — | 24h/4h | 同左 |
| 本地化 | 繁中台湾用语 | + 错误讯息完整 | — |
| 无障碍 | 侧边栏对比度 WCAG AA | 键盘可操作 | — |

---

## 依赖与假设

| 依赖 | 风险 | 缓解 |
|------|------|------|
| 亚马逊 PA-API 配额 | 高 | 快取 + 批次离峰 |
| 台湾站 GTIN 揭露 | 中 | 双站抽样选 P0 站 |
| Chrome 政策（联盟、单一用途） | 中 | 商店描述诚实、隐私政策连结 |
| Associates 审核 | 中 | 先以内容站合规流量申请 |

---

## 追溯矩阵（需求 → 旅程）

| 需求 | 旅程 |
|------|------|
| CB-P0-F-003~006 | S1 |
| CB-P0-F-009 | S2 |
| CB-P0-F-007 | S3 |
| CB-P0-F-008 | S4 |
| CB-P1-F-003 | S5 |
| CB-P1-S-001 | S6 |

---

## 相关文档

- [PRD-conservative-mvp.md](./PRD-conservative-mvp.md)
- [07-team-roles-and-delivery-plan.md](./07-team-roles-and-delivery-plan.md)
