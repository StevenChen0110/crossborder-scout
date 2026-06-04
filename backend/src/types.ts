export type MatchLevel =
  | "gtin_exact"
  | "no_gtin"
  | "no_asin"
  | "no_match"
  | "api_unconfigured"
  | "ambiguous"
  | "invalid_gtin";

export type SourceSite = "pchome" | "momo";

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

export interface FeedbackRequest {
  gtin?: string;
  source_site?: SourceSite;
  product_url?: string;
  issue_type: "wrong_match" | "missing_gtin" | "wrong_price" | "other";
  notes?: string;
}

export interface HealthResponse {
  status: "ok";
  version: string;
  mock_mode: boolean;
  pa_api_configured: boolean;
  timestamp: string;
}
