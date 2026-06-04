import type { SourceSite } from "./types.js";
import { DEFAULT_SETTINGS } from "./types.js";

export type AnalyticsEventName =
  | "card_shown"
  | "affiliate_click"
  | "feedback_submitted"
  | "gtin_miss"
  | "match_no_asin"
  | "match_error"
  | "gtin_ambiguous"
  | "api_match";

export interface AnalyticsPayload {
  name: AnalyticsEventName;
  source_site?: SourceSite;
  product_id?: string;
  gtin_hash?: string;
  match_level?: string;
  meta?: Record<string, string | number | boolean>;
}

async function getApiBaseUrl(): Promise<string> {
  const stored = await chrome.storage.sync.get(["apiBaseUrl"]);
  return stored.apiBaseUrl ?? DEFAULT_SETTINGS.apiBaseUrl;
}

function isLocalDevApi(base: string): boolean {
  try {
    const u = new URL(base);
    return u.hostname === "localhost" || u.hostname === "127.0.0.1";
  } catch {
    return true;
  }
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function hashGtin(gtin: string): Promise<string> {
  return sha256Hex(gtin);
}

export async function trackEvent(payload: AnalyticsPayload): Promise<void> {
  const base = (await getApiBaseUrl()).replace(/\/$/, "");
  const url = `${base}/v1/events`;
  const body = {
    ...payload,
    ts: new Date().toISOString(),
  };

  if (isLocalDevApi(base)) {
    console.debug("[CrossBorder Scout:event]", body.name, body);
  }

  try {
    await chrome.runtime.sendMessage({
      type: "API_POST",
      payload: { url, body },
    });
  } catch {
    // 后端不可达时静默失败，不影响比价流程
  }
}
