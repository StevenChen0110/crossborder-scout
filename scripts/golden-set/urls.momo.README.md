# momo Golden Set URL 清单（P1）

**状态**：Phase 0 主站为 PChome；momo 为 **P1**，暂不阻塞送审。

## 文件

- `urls.momo.json` — 结构已就绪，占位 `i_code` 需替换为真实在售商品编号。

## 下一步（需用户 / Data）

1. 从 momo 3C 分类页复制 **真实** `GoodsDetail.jsp?i_code=…` 链接（约 50–80 条）。
2. 运行 `npm run golden-set:sample` 对比 GTIN 命中率。
3. 更新 `docs/10-site-selection-report.md` 决策记录。

## 注意

- momo 页面结构与 PChome 不同，GTIN 多在规格区或 JSON-LD，需扩展已注入后再人工抽检。
- 勿使用递增假 `i_code`（如 10000001）做质量闸门，仅作结构示例。
