import type {
  CardState,
  ExtensionSettings,
  MatchRequest,
  MatchResponse,
  SourceSite,
} from "../types.js";
import { DEFAULT_SETTINGS } from "../types.js";

export async function getSettings(): Promise<ExtensionSettings> {
  const stored = await chrome.storage.sync.get(["apiBaseUrl"]);
  return {
    apiBaseUrl: stored.apiBaseUrl ?? DEFAULT_SETTINGS.apiBaseUrl,
  };
}

export async function fetchMatch(
  request: MatchRequest,
): Promise<MatchResponse> {
  const settings = await getSettings();
  const url = `${settings.apiBaseUrl.replace(/\/$/, "")}/v1/match`;

  const res = await chrome.runtime.sendMessage({
    type: "API_MATCH",
    payload: { url, body: request },
  });

  if (!res?.ok) {
    throw new Error(res?.error ?? "API request failed");
  }
  return res.data as MatchResponse;
}

function formatJpy(n: number): string {
  return `¥${n.toLocaleString("ja-JP")}`;
}

function formatTwd(n: number): string {
  return `NT$${n.toLocaleString("zh-TW")}`;
}

function formatTimestamp(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("zh-TW", { hour12: false });
  } catch {
    return iso;
  }
}

const STYLES = `
:host {
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", sans-serif;
}
.card {
  position: fixed;
  top: 80px;
  right: 16px;
  width: 300px;
  max-height: calc(100vh - 100px);
  overflow-y: auto;
  z-index: 2147483646;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(15, 23, 42, 0.15);
  color: #0f172a;
  font-size: 13px;
  line-height: 1.5;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
  font-weight: 600;
  font-size: 14px;
}
.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  color: #64748b;
  padding: 0 4px;
  line-height: 1;
}
.body { padding: 14px; }
.status-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  font-size: 12px;
}
.dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.dot.ok { background: #22c55e; }
.dot.muted { background: #94a3b8; }
.dot.warn { background: #f59e0b; }
.price-block { margin: 10px 0; }
.price-jpy { font-size: 20px; font-weight: 700; }
.price-twd { color: #475569; margin-top: 2px; }
.meta { font-size: 11px; color: #64748b; margin-top: 6px; }
.warning {
  background: #fffbeb;
  border-left: 3px solid #f59e0b;
  padding: 8px 10px;
  margin: 8px 0;
  font-size: 12px;
  border-radius: 0 6px 6px 0;
}
.warning.info { background: #f0f9ff; border-color: #0ea5e9; }
.cta {
  display: block;
  width: 100%;
  margin-top: 12px;
  padding: 10px;
  background: #ff9900;
  color: #111;
  text-align: center;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  box-sizing: border-box;
}
.cta:hover { background: #e88b00; }
.disclaimer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
  font-size: 10px;
  color: #94a3b8;
  line-height: 1.4;
}
.skeleton {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.2s infinite;
  border-radius: 6px;
  height: 16px;
  margin: 6px 0;
}
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.retry-btn {
  margin-top: 10px;
  padding: 8px 14px;
  border: 1px solid #cbd5e1;
  background: #fff;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}
.golden-footer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #e2e8f0;
  font-size: 10px;
  color: #64748b;
}
.golden-footer .label { margin-bottom: 6px; }
.golden-btn {
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 7px 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  border-radius: 6px;
  cursor: pointer;
  font-size: 11px;
  color: #334155;
  box-sizing: border-box;
}
.golden-btn:hover { background: #f1f5f9; }
.educational { color: #475569; font-size: 12px; }
.feedback-link { font-size: 11px; color: #2563eb; margin-top: 8px; display: inline-block; }
`;

export interface SideCardOptions {
  onExportGoldenSet?: () => Promise<number>;
  onAffiliateClick?: (gtinHash: string) => void;
}

export class SideCard {
  private host: HTMLDivElement;
  private shadow: ShadowRoot;
  private onRetry?: () => void;
  private onExportGoldenSet?: () => Promise<number>;
  private onAffiliateClick?: (gtinHash: string) => void;
  private lastGtinForClick = "";

  constructor(onRetry?: () => void, options?: SideCardOptions) {
    this.onRetry = onRetry;
    this.onExportGoldenSet = options?.onExportGoldenSet;
    this.onAffiliateClick = options?.onAffiliateClick;
    this.host = document.createElement("div");
    this.host.id = "crossborder-scout-root";
    this.shadow = this.host.attachShadow({ mode: "closed" });
    document.documentElement.appendChild(this.host);
  }

  render(state: CardState, _site: SourceSite): void {
    const style = document.createElement("style");
    style.textContent = STYLES;

    const card = document.createElement("div");
    card.className = "card";

    const header = document.createElement("div");
    header.className = "header";
    header.innerHTML = `<span>CrossBorder Scout</span>`;

    const closeBtn = document.createElement("button");
    closeBtn.className = "close-btn";
    closeBtn.textContent = "×";
    closeBtn.title = "關閉";
    closeBtn.addEventListener("click", () => this.destroy());
    header.appendChild(closeBtn);
    card.appendChild(header);

    const body = document.createElement("div");
    body.className = "body";
    body.appendChild(this.renderBody(state));
    if (this.onExportGoldenSet) {
      body.appendChild(this.renderGoldenSetFooter());
    }
    card.appendChild(body);

    this.shadow.replaceChildren(style, card);
  }

  private renderBody(state: CardState): HTMLElement {
    const wrap = document.createElement("div");

    switch (state.kind) {
      case "loading":
        wrap.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;
        break;

      case "no_gtin":
        wrap.innerHTML = `
          <div class="status-row"><span class="dot muted"></span><span>無法比價</span></div>
          <p class="educational">此商品頁未找到有效的 GTIN / JAN 條碼，無法安全對照日本 Amazon 同款。請查看商品規格或包裝上的國際條碼。</p>
        `;
        break;

      case "invalid_gtin":
        wrap.innerHTML = `
          <div class="status-row"><span class="dot muted"></span><span>條碼格式無效</span></div>
          <p class="educational">偵測到條碼 ${state.gtin ?? ""} 但校驗失敗，無法比價。</p>
        `;
        break;

      case "ambiguous":
        wrap.innerHTML = `
          <div class="status-row"><span class="dot warn"></span><span>條碼衝突</span></div>
          <p class="educational">${state.message ?? "此頁面找到多個不同的 GTIN，為避免誤配，不顯示價格。"}</p>
          <p class="meta">GTIN: ${state.gtin}</p>
        `;
        break;

      case "no_asin":
        wrap.innerHTML = `
          <div class="status-row"><span class="dot muted"></span><span>無對照商品</span></div>
          <p class="educational">${state.message ?? "找不到對應的日本 Amazon 商品，無法顯示價格。"}</p>
          <p class="meta">JAN: ${state.gtin}</p>
          <a class="feedback-link" href="mailto:feedback@crossborder-scout.example?subject=CrossBorder%20Scout%20回報">回報此商品</a>
        `;
        break;

      case "price_unavailable":
        wrap.innerHTML = `
          <div class="status-row"><span class="dot muted"></span><span>尚無法取得日本官方價格</span></div>
          <p class="educational">${state.message}</p>
          <p class="meta">JAN: ${state.gtin}</p>
          <a class="feedback-link" href="mailto:feedback@crossborder-scout.example?subject=CrossBorder%20Scout%20回報">回報此商品</a>
        `;
        break;

      case "error": {
        wrap.innerHTML = `<p class="educational">${state.message}</p>`;
        const btn = document.createElement("button");
        btn.className = "retry-btn";
        btn.textContent = "重試";
        btn.addEventListener("click", () => this.onRetry?.());
        wrap.appendChild(btn);
        break;
      }

      case "match": {
        const d = state.data;
        this.lastGtinForClick = d.gtin ?? "";
        wrap.innerHTML = `
          <div class="status-row"><span class="dot ok"></span><span>GTIN 一致 ✓</span></div>
          <p class="meta">JAN: ${d.gtin}</p>
          <div class="price-block">
            <div class="price-jpy">${formatJpy(d.price_jpy!)}</div>
            <div class="price-twd">約 ${formatTwd(d.price_twd_estimate!)}</div>
          </div>
          <p class="meta">匯率更新：${formatTimestamp(d.fx_timestamp)}<br>價格更新：${formatTimestamp(d.price_updated_at)}</p>
        `;

        for (const w of d.warnings ?? []) {
          const el = document.createElement("div");
          el.className = `warning${w.severity === "info" ? " info" : ""}`;
          el.textContent = `⚠ ${w.message}`;
          wrap.appendChild(el);
        }

        if (d.affiliate_url) {
          const cta = document.createElement("a");
          cta.className = "cta";
          cta.href = d.affiliate_url;
          cta.target = "_blank";
          cta.rel = "noopener noreferrer";
          cta.textContent = "在日本 Amazon 查看";
          cta.addEventListener("click", () => {
            if (this.lastGtinForClick && this.onAffiliateClick) {
              void import("../analytics.js").then(({ hashGtin }) =>
                hashGtin(this.lastGtinForClick).then((h) =>
                  this.onAffiliateClick?.(h),
                ),
              );
            }
          });
          wrap.appendChild(cta);
        }

        const disclaimer = document.createElement("div");
        disclaimer.className = "disclaimer";
        disclaimer.textContent =
          "未含運費、關稅；價格僅供參考。本站含聯盟行銷連結。";
        wrap.appendChild(disclaimer);
        break;
      }
    }

    return wrap;
  }

  private renderGoldenSetFooter(): HTMLElement {
    const footer = document.createElement("div");
    footer.className = "golden-footer";
    footer.innerHTML = `<div class="label">Golden Set（開發／QA）</div>`;

    const exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "golden-btn";
    exportBtn.textContent = "匯出 Golden Set 紀錄";
    exportBtn.addEventListener("click", async () => {
      const count = await this.onExportGoldenSet?.();
      exportBtn.textContent =
        count && count > 0
          ? `已下載 ${count} 筆紀錄`
          : "尚無紀錄可匯出";
      setTimeout(() => {
        exportBtn.textContent = "匯出 Golden Set 紀錄";
      }, 2500);
    });
    footer.appendChild(exportBtn);
    return footer;
  }

  destroy(): void {
    this.host.remove();
  }
}

export function mapResponseToCardState(
  response: MatchResponse,
): CardState {
  switch (response.match_level) {
    case "gtin_exact":
      if (
        !response.price_jpy ||
        response.price_jpy <= 0 ||
        !response.jp_asin
      ) {
        return {
          kind: "no_asin",
          gtin: response.gtin ?? "",
          message: "無法取得有效價格",
        };
      }
      return { kind: "match", data: response };

    case "ambiguous":
      return {
        kind: "ambiguous",
        gtin: response.gtin ?? "",
        message: response.message,
      };

    case "invalid_gtin":
      return { kind: "invalid_gtin", gtin: response.gtin };

    case "no_asin":
      return {
        kind: "no_asin",
        gtin: response.gtin ?? "",
        message: response.message,
      };

    case "api_unconfigured":
      return {
        kind: "price_unavailable",
        gtin: response.gtin ?? "",
        message:
          response.message ??
          "尚未設定 Amazon PA-API，無法取得日本官方價格。請聯絡管理員。",
        reason: "api_unconfigured",
      };

    case "no_match":
      return {
        kind: "price_unavailable",
        gtin: response.gtin ?? "",
        message:
          response.message ??
          "尚無法取得日本官方價格：找不到對應的日本 Amazon 商品。",
        reason: "no_match",
      };

    default:
      return { kind: "error", message: response.message ?? "未知錯誤" };
  }
}
