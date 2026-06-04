import {
  appendGoldenSetRecord,
  buildGoldenSetRecord,
  exportGoldenSetCsv,
} from "./golden-set.js";
import {
  detectSourceSite,
  extractGtinDetail,
  extractProductId,
  isValidGtinChecksum,
  normalizeGtin,
} from "./gtin.js";
import type { GtinExtractDetail } from "./gtin.js";
import {
  SideCard,
  fetchMatch,
  mapResponseToCardState,
} from "./ui/card.js";
import type { CardState } from "./types.js";
import { hashGtin, trackEvent } from "./analytics.js";

const DEBOUNCE_MS = 400;

let card: SideCard | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let lastGtin: string | null = null;
let lastGoldenSetKey: string | null = null;

function goldenSetDedupeKey(
  detail: GtinExtractDetail,
  productId?: string,
): string {
  const gtinPart =
    detail.status === "found"
      ? detail.gtin
      : detail.status === "ambiguous"
        ? detail.gtins.join("|")
        : "";
  return `${window.location.href}|${gtinPart}|${detail.status}|${productId ?? ""}`;
}

async function maybeRecordGoldenSet(
  site: "pchome" | "momo",
  detail: GtinExtractDetail,
  productId?: string,
): Promise<void> {
  const key = goldenSetDedupeKey(detail, productId);
  if (key === lastGoldenSetKey) return;
  lastGoldenSetKey = key;
  await appendGoldenSetRecord(buildGoldenSetRecord(site, detail, productId));
}

function show(state: CardState, site: "pchome" | "momo"): void {
  if (!card) {
    card = new SideCard(() => run(), {
      onExportGoldenSet: () => exportGoldenSetCsv(),
      onAffiliateClick: (gtinHash) => {
        void trackEvent({
          name: "affiliate_click",
          source_site: site,
          gtin_hash: gtinHash,
        });
      },
    });
  }
  card.render(state, site);
  void emitCardAnalytics(state, site);
}

async function emitCardAnalytics(
  state: CardState,
  site: "pchome" | "momo",
): Promise<void> {
  const productId = extractProductId();
  const base = { source_site: site, product_id: productId };

  switch (state.kind) {
    case "match": {
      const h = await hashGtin(state.data.gtin ?? "");
      void trackEvent({
        name: "card_shown",
        ...base,
        gtin_hash: h,
        match_level: "gtin_exact",
      });
      break;
    }
    case "no_gtin":
      void trackEvent({ name: "gtin_miss", ...base });
      break;
    case "ambiguous":
      void trackEvent({ name: "gtin_ambiguous", ...base });
      break;
    case "no_asin": {
      const h = state.gtin ? await hashGtin(state.gtin) : undefined;
      void trackEvent({
        name: "match_no_asin",
        ...base,
        gtin_hash: h,
      });
      break;
    }
    case "price_unavailable": {
      const h = state.gtin ? await hashGtin(state.gtin) : undefined;
      void trackEvent({
        name: "match_no_asin",
        ...base,
        gtin_hash: h,
        match_level: state.reason ?? "no_match",
      });
      break;
    }
    case "error":
      void trackEvent({ name: "match_error", ...base });
      break;
    default:
      break;
  }
}

async function run(): Promise<void> {
  const site = detectSourceSite();
  if (!site) return;

  show({ kind: "loading" }, site);

  const extracted = extractGtinDetail();
  const productId = extractProductId();
  void maybeRecordGoldenSet(site, extracted, productId);

  if (extracted.status === "none") {
    show({ kind: "no_gtin" }, site);
    return;
  }

  if (extracted.status === "ambiguous") {
    show(
      {
        kind: "ambiguous",
        gtin: extracted.gtins.join(", "),
        message: "此頁面找到多個不同的 GTIN，為避免誤配，不顯示價格。",
      },
      site,
    );
    return;
  }

  const gtin = extracted.gtin;
  const normalized = normalizeGtin(gtin);
  if (!normalized || !isValidGtinChecksum(normalized)) {
    show({ kind: "invalid_gtin", gtin }, site);
    return;
  }

  if (normalized === lastGtin) return;
  lastGtin = normalized;

  try {
    const response = await fetchMatch({
      gtin: normalized,
      source_site: site,
      product_id: productId,
    });

    // HARD RULE: only gtin_exact shows full price card
    if (response.match_level !== "gtin_exact") {
      show(mapResponseToCardState(response), site);
      const h = await hashGtin(normalized);
      void trackEvent({
        name: "api_match",
        source_site: site,
        product_id: productId,
        gtin_hash: h,
        match_level: response.match_level,
      });
      return;
    }

    if (
      !response.price_jpy ||
      response.price_jpy <= 0 ||
      !response.jp_asin
    ) {
      show(
        {
          kind: "no_asin",
          gtin: normalized,
          message: "無法取得有效價格",
        },
        site,
      );
      return;
    }

    show({ kind: "match", data: response }, site);
  } catch (err) {
    show(
      {
        kind: "error",
        message: err instanceof Error ? err.message : "連線失敗，請稍後重試",
      },
      site,
    );
  }
}

function scheduleRun(): void {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    lastGtin = null;
    lastGoldenSetKey = null;
    run();
  }, DEBOUNCE_MS);
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "EXPORT_GOLDEN_SET") {
    void exportGoldenSetCsv().then((count) => {
      sendResponse({ ok: true, count });
    });
    return true;
  }
  return false;
});

function init(): void {
  scheduleRun();

  const observer = new MutationObserver(() => scheduleRun());
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
