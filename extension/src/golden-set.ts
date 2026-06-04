import type { SourceSite } from "./types.js";
import type { GtinExtractDetail } from "./gtin.js";

export const GOLDEN_SET_STORAGE_KEY = "goldenSetRecords";
export const MAX_GOLDEN_SET_RECORDS = 500;

export interface GoldenSetRecord {
  timestamp: string;
  source_site: SourceSite;
  url: string;
  product_id?: string;
  gtin: string;
  extraction_method: string;
  page_title_snippet: string;
  user_agent: string;
}

const TEMPLATE_COLUMNS = [
  "dataset_version",
  "record_id",
  "tw_platform",
  "tw_product_url",
  "tw_sku_id",
  "tw_title",
  "tw_gtin",
  "tw_gtin_source",
  "expected_jp_asin",
  "expected_jp_title",
  "jp_gtin",
  "jan_code",
  "match_type",
  "expected_match_result",
  "voltage_tw",
  "voltage_jp",
  "voltage_warning_expected",
  "warranty_note_expected",
  "reviewer",
  "review_date",
  "notes",
] as const;

const EXTRA_COLUMNS = ["extraction_method", "user_agent", "collected_at"] as const;

export const GOLDEN_SET_CSV_COLUMNS = [
  ...TEMPLATE_COLUMNS,
  ...EXTRA_COLUMNS,
] as const;

function platformLabel(site: SourceSite): string {
  return site === "pchome" ? "PChome" : "momo";
}

function gtinSourceLabel(method: string): string {
  switch (method) {
    case "jsonld":
      return "json_ld";
    case "meta":
      return "meta";
    case "regex":
      return "page_spec";
    case "none":
      return "missing";
    default:
      return method;
  }
}

function titleSnippet(maxLen = 120): string {
  const t = document.title.trim();
  if (t.length <= maxLen) return t;
  return `${t.slice(0, maxLen)}…`;
}

function detailGtin(detail: GtinExtractDetail): string {
  if (detail.status === "found") return detail.gtin;
  if (detail.status === "ambiguous") return detail.gtins.join("|");
  return "";
}

function detailMethod(detail: GtinExtractDetail): string {
  if (detail.status === "none") return "none";
  return detail.method;
}

export function buildGoldenSetRecord(
  site: SourceSite,
  detail: GtinExtractDetail,
  productId?: string,
): GoldenSetRecord {
  return {
    timestamp: new Date().toISOString(),
    source_site: site,
    url: window.location.href,
    product_id: productId,
    gtin: detailGtin(detail),
    extraction_method: detailMethod(detail),
    page_title_snippet: titleSnippet(),
    user_agent: navigator.userAgent,
  };
}

export async function getGoldenSetRecords(): Promise<GoldenSetRecord[]> {
  const stored = await chrome.storage.local.get(GOLDEN_SET_STORAGE_KEY);
  const rows = stored[GOLDEN_SET_STORAGE_KEY];
  return Array.isArray(rows) ? (rows as GoldenSetRecord[]) : [];
}

export async function appendGoldenSetRecord(
  record: GoldenSetRecord,
): Promise<number> {
  const existing = await getGoldenSetRecords();
  const next = [...existing, record];
  const trimmed =
    next.length > MAX_GOLDEN_SET_RECORDS
      ? next.slice(next.length - MAX_GOLDEN_SET_RECORDS)
      : next;
  await chrome.storage.local.set({ [GOLDEN_SET_STORAGE_KEY]: trimmed });
  return trimmed.length;
}

export async function clearGoldenSetRecords(): Promise<void> {
  await chrome.storage.local.remove(GOLDEN_SET_STORAGE_KEY);
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function recordToRow(record: GoldenSetRecord, index: number): string[] {
  const jan = record.gtin && !record.gtin.includes("|") ? record.gtin : "";
  return [
    "v0.1",
    String(index + 1).padStart(3, "0"),
    platformLabel(record.source_site),
    record.url,
    record.product_id ?? "",
    record.page_title_snippet,
    record.gtin,
    gtinSourceLabel(record.extraction_method),
    "",
    "",
    jan,
    jan,
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "extension_collect",
    record.extraction_method,
    record.user_agent,
    record.timestamp,
  ];
}

export function recordsToCsv(records: GoldenSetRecord[]): string {
  const header = GOLDEN_SET_CSV_COLUMNS.join(",");
  const lines = records.map((r, i) =>
    recordToRow(r, i).map(escapeCsvCell).join(","),
  );
  return [header, ...lines].join("\n");
}

export function downloadGoldenSetCsv(csv: string): void {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `golden-set-export-${stamp}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportGoldenSetCsv(): Promise<number> {
  const records = await getGoldenSetRecords();
  if (records.length === 0) return 0;
  downloadGoldenSetCsv(recordsToCsv(records));
  return records.length;
}
