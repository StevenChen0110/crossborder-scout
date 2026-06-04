# 08 — 上市策略与商业化

## GTM 总策略

**产品_led 增长（PLG）** + **信任内容** + **精准社群**，Phase 0 不砸大规模广告，以 **准确度口碑** 驱动自然安装。

| 阶段 | GTM 目标 | 主渠道 |
|------|----------|--------|
| P0（封闭/公开 Beta） | 1,000 安装；验证匹配率 | 3C 社群种子用户 |
| P1 | 10,000 MAU；首笔联盟收入 | Chrome 商店 ASO + KOL |
| P2 | 50,000 MAU；Premium 试点 | 转运合作 + SEO 矩阵 |

---

## 品牌与讯息架构

### 产品名

- **对外**：CrossBorder Scout（暂名）
- **中文副标**：「台湾逛、日本比 — 条码同款才比价」
- **命名下一步**：Week 4 前完成商标初步检索（智财事务所报价 3 家）

### 核心讯息层级

| 层级 | 文案 |
|------|------|
| **主讯息** | 同款 GTIN，才给你日本 Amazon 对照价 |
| **信任讯息** | 配不到就不乱猜，保护你不买错款 |
| **风险讯息** | 110V / 100V、平輸保固，规则一眼看懂 |
| **行动讯息** | 一键查看日本页面（含联盟揭露） |

### 禁用讯息

- 「保证最低价」「一定划算」
- 「AI 帮你猜同款」（Phase 0–1）
- 未含运税却暗示「净赚 X%」

---

## 上市时间表

| 周 | 动作 | 负责人 | KPI |
|----|------|--------|-----|
| W4 | 封闭 Beta 50 人（Mobile01 私讯） | PM | 安装 50 |
| W6 | 公开 Beta + 反馈表单 | PM | NPS ≥30 |
| W8 | Chrome Web Store 正式版 | Extension | 商店评分 ≥4.2 |
| W10 | 第一篇「GTIN 是什么」SEO 文 | PM | 有机点击 500 |
| W12 | YouTube 3C 频道合作 1 支 | PM | 安装 2,000 |
| W16 | 第二站上线新闻稿（电子报） | PM | PR 曝光 1 篇 |

---

## 渠道 playbook

### Chrome Web Store（ASO）

| 元素 | 内容建议 |
|------|----------|
| 标题 | CrossBorder Scout — 台湾3C日本Amazon GTIN比价 |
| 关键字 | 日本亞馬遜、比價、PChome、momo、JAN、跨境、平輸 |
| 截图 | ① GTIN 一致 ② 价差 ③ 电压警告 ④ 无匹配诚实说明 ⑤ 联盟揭露 |
| 下一步 | W3 完成 A/B 截图两版，W8 看转化率 |

### 社群（PTT / Dcard / FB）

- **PTT**：Soft_Job、Mobile01 仅 **真实心得**，禁止洗版；PM 以开发者身份回复。
- **Dcard**：3C 板「日本买吹风机攻略」软植入。
- **FB 社团**：智慧家居、日本代購 — 提供 **免费比价截图工具**（非 spam）。

### KOL / 媒体

| 类型 | 合作模式 | 预算假设 |
|------|----------|----------|
| 中型 3C YouTuber（5–15 万订阅） | 赞助一支「安装教学+实测准确度」 | NT$30,000–60,000/支 |
| 小型开箱频道 | 联盟分润 + 免费 Premium | 低现金 |
| 科技媒体 | 新闻稿 + 独家 Beta | PR 时间成本 |

**筛选标准**：愿实测错配案例；接受「无 GTIN 不显示」叙事。

---

## 商业化执行清单

| # | 项目 | 阶段 | 下一步 |
|---|------|------|--------|
| 1 | 亚马逊 Associates 注册 | P0 W2 | PM 提交网站 URL（需隐私权页） |
| 2 | 追踪 tag 部署 | P0 W4 | Backend 环境变量 `AMZ_ASSOC_TAG` |
| 3 | 联盟揭露 UI | P0 W4 | Design 固定条样式入库 |
| 4 | 台湾站联盟洽谈 | P1 W6 | PM 邮件商务窗口（PChome/momo） |
| 5 | Premium waitlist | P1 W8 | Landing on Vercel + GA4 |
| 6 | 发票/金流（Premium） | P1 W12 | 绿界或 Stripe 评估（台湾发票） |
| 7 | 转运 MOU 模板 | P2 Q1 | Legal 提供引荐合约范本 |

---

## 合作路线图

```mermaid
timeline
  title 合作伙伴路线图
  section P0
    Associates 上线 : 亚马逊联盟
    3C 种子用户社群 : 社群
  section P1
    第二电商站 : 产品
    KOL 批次合作 : 营销
    转运内容互链 : Buyandship 类
  section P2
    转运分润试点 : 商业
    品牌 B2B 洞察 : 数据
```

| 伙伴类型 | 目标伙伴（示例） | 价值交换 | 启动周 |
|----------|------------------|----------|--------|
| 联盟 | Amazon Associates | 佣金 | W2 |
| 内容 | Mobile01、EOS 等 | 曝光 | W6 |
| 物流 | Buyandship、台集运 | 引荐费 / 教育文 | W14 |
| 数据 | 汇率 API 供应商 | 稳定汇率 | W3 |
| 支付 | 绿界 | Premium 收款 | W12 |

---

## 定价与包装（GTM 视角）

| 层级 | 对外说法 | 升级触发 |
|------|----------|----------|
| Free | 「安心比价」 | 默认 |
| Plus | 「追价神器」 | 用户手动追踪 ≥3 次/周 |
| Pro | 「代购工作台」 | 问卷识别到小 K 型 |

---

## _launch 清单（Go-Live）

- [ ] 隐私权政策 URL 可点
- [ ] 联盟揭露 100% 价格场景
- [ ] 客服信箱 support@（域名下一步：Week 2 注册 crossborderscout.tw 或同类）
- [ ] Golden Set ≥100 且匹配率达标
- [ ] 商店审核通过
- [ ] 事件仪表板可看 DAU/匹配率
- [ ] rollback 方案（扩展版本回退 <1h）

---

## 内容 SEO 矩阵（P1 起）

| 长尾词 | 内容型态 | CTA |
|--------|----------|-----|
| PChome 比 日本亞馬遜 | 教学文 | 安装扩展 |
| JAN 條碼 查 ASIN | 工具说明 | 安装扩展 |
| 100V 吹風機 台灣 | 规则说明 | 安装扩展 |
| 平輸 保固 Dyson | 风险文 | 安装扩展 |

---

## 相关文档

- [02-business-model.md](./02-business-model.md)
- [09-metrics-risks-and-compliance.md](./09-metrics-risks-and-compliance.md)
- [03-target-audience-and-personas.md](./03-target-audience-and-personas.md)
