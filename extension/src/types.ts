export type SourceSite = "pchome" | "momo";

export type MatchLevel =
  | "gtin_exact"
  | "no_gtin"
  | "no_asin"
  | "no_match"
  | "api_unconfigured"
  | "ambiguous"
  | "invalid_gtin";

export interface MatchRequest {
  gtin: string;
  source_site: SourceSite;
  product_id?: string;
}

export interface Warning {
  code: string;
  severity: "info" | "warn" | "error";
  message: string;
}

export interface MatchResponse {
  match_level: MatchLevel;
  gtin?: string;
  jp_asin?: string;
  title?: string;
  price_jpy?: number;
  price_twd_estimate?: number;
  fx_rate?: number;
  fx_timestamp?: string;
  price_updated_at?: string;
  warnings?: Warning[];
  affiliate_url?: string;
  rules_version?: string;
  message?: string;
}

export type CardState =
  | { kind: "loading" }
  | { kind: "no_gtin" }
  | { kind: "invalid_gtin"; gtin?: string }
  | { kind: "ambiguous"; gtin: string; message?: string }
  | { kind: "no_asin"; gtin: string; message?: string }
  | {
      kind: "price_unavailable";
      gtin: string;
      message: string;
      reason?: "api_unconfigured" | "no_match";
    }
  | { kind: "error"; message: string }
  | { kind: "match"; data: MatchResponse };

export interface ExtensionSettings {
  apiBaseUrl: string;
}

declare const __API_BASE_URL__: string | undefined;

export const DEFAULT_SETTINGS: ExtensionSettings = {
  apiBaseUrl:
    typeof __API_BASE_URL__ !== "undefined"
      ? __API_BASE_URL__
      : "http://localhost:3000",
};
