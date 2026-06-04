# @crossborder-scout/shared

GTIN 校验与规范化（checksum + normalize），供 `backend`、`extension`（esbuild bundle）、`scripts/golden-set` 共用。

DOM/JSON-LD 抽取逻辑仅在 `extension/src/gtin.ts`；离线 HTML 抽取见 `scripts/golden-set/extract-gtin-offline.ts`。
