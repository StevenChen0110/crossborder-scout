/**
 * P1 — momo.com.tw / momoshop.com.tw（Phase 0 未启用）
 *
 * manifest 未包含 momo host_permissions。恢复步骤见 extension/README.md
 * 与 scripts/golden-set/urls.momo.json。
 */

import type { SourceSite } from "../types.js";

/** P1: 取消注释并在 gtin.ts detectSourceSite 中调用 */
export function detectMomoSourceSite(): SourceSite | null {
  const host = window.location.hostname;
  if (!host.includes("momo.com.tw") && !host.includes("momoshop.com.tw")) {
    return null;
  }
  return "momo";
}

/** P1: localhost fixture 模拟 momo 商品页 */
export function detectMomoLocalFixture(): SourceSite | null {
  const host = window.location.hostname;
  if (host !== "localhost" && host !== "127.0.0.1") return null;
  if (window.location.pathname.includes("/goods/")) return "momo";
  return null;
}

/** P1: momo 商品 ID（i_code 等） */
export function extractMomoProductId(): string | undefined {
  const path = window.location.pathname;
  const momo = path.match(/\/goods\/([^/?#]+)/);
  if (momo) return momo[1];
  const query = new URLSearchParams(window.location.search).get("i_code");
  return query ?? undefined;
}
