import { getGoldenSetRecords, recordsToCsv } from "./golden-set.js";

interface ApiProxyMessage {
  type: "API_MATCH" | "API_POST";
  payload: {
    url: string;
    body: unknown;
  };
}

interface ApiProxyResponse {
  ok: boolean;
  data?: unknown;
  error?: string;
}

async function downloadGoldenSetFromBackground(): Promise<number> {
  const records = await getGoldenSetRecords();
  if (records.length === 0) return 0;

  const csv = recordsToCsv(records);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const url = `data:text/csv;charset=utf-8,${encodeURIComponent("\uFEFF" + csv)}`;
  await chrome.downloads.download({
    url,
    filename: `golden-set-export-${stamp}.csv`,
    saveAs: true,
  });
  return records.length;
}

chrome.runtime.onMessage.addListener(
  (
    message: ApiProxyMessage | { type: string },
    _sender,
    sendResponse: (response: ApiProxyResponse | { ok: boolean; count?: number }) => void,
  ) => {
    if (message.type === "API_MATCH" || message.type === "API_POST") {
      const apiMsg = message as ApiProxyMessage;
      (async () => {
        try {
          const res = await fetch(apiMsg.payload.url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(apiMsg.payload.body),
          });

          if (!res.ok) {
            const text = await res.text();
            sendResponse({ ok: false, error: `HTTP ${res.status}: ${text}` });
            return;
          }

          const data = await res.json().catch(() => ({}));
          sendResponse({ ok: true, data });
        } catch (err) {
          sendResponse({
            ok: false,
            error: err instanceof Error ? err.message : "Network error",
          });
        }
      })();
      return true;
    }

    if (message.type === "EXPORT_GOLDEN_SET_BG") {
      void downloadGoldenSetFromBackground().then((count) => {
        sendResponse({ ok: count > 0, count });
      });
      return true;
    }

    return false;
  },
);

chrome.commands.onCommand.addListener((command) => {
  if (command !== "export-golden-set") return;

  void (async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      try {
        const res = await chrome.tabs.sendMessage(tab.id, {
          type: "EXPORT_GOLDEN_SET",
        });
        if (res?.ok && res.count > 0) return;
      } catch {
        // content script 未注入
      }
    }

    const count = await downloadGoldenSetFromBackground();
    // 无记录时静默，避免生产环境 console 噪音
  })();
});
