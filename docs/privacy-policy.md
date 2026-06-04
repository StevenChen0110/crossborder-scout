# CrossBorder Scout 隐私权政策（草案）

**生效日期**：待定（送审前由法务确认）  
**联络**：见 `docs/BLOCKERS-FOR-USER.md` 中的联络信箱占位

## 我们收集什么

- **不收集**可识别个人身分之资料（姓名、Email、精确位置）。
- 扩展在商品页读取 **公开页面内容**（GTIN / 商品编号），用于比对日本 Amazon。
- 可选分析事件仅含：`source_site`、`product_id`、**GTIN 单向哈希**、事件名称与时间戳。

## 我们如何使用

- 提供 GTIN 精确比价与规则式风险提示。
- 聚合分析以改善 GTIN 命中率与错误回报（用户主动反馈除外）。

## 数据存储

- 分析事件与反馈由 **您自架后端** 写入 `data/events/`、`data/feedback/`（本机 JSONL，已 gitignore）。
- 扩展设定（API 位址）存于 Chrome `storage.sync`。

## 第三方

- **Amazon Product Advertising API**（有密钥时）用于查询日本站商品；受 Amazon Associates 政策约束。
- **台湾电商网站**（PChome、momo）：仅读取您已开启的商品页 DOM，不向电商回传个人资料。

## 您的权利

- 可随时卸载扩展并删除后端 `data/` 目录。
- 反馈可不含 GTIN 明文（后端仅存您提交的字段）。

## 变更

政策更新后将透过扩展更新说明或 GitHub 公告。

**静态页**：仓库内 `privacy/index.html` 供 GitHub Pages 托管，manifest `privacy_policy` 须指向 HTTPS 公开 URL。
