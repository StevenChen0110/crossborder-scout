import {
  clearGoldenSetRecords,
  exportGoldenSetCsv,
  getGoldenSetRecords,
} from "./golden-set.js";
import { DEFAULT_SETTINGS } from "./types.js";

const versionEl = document.getElementById("version")!;
const apiInput = document.getElementById("apiBaseUrl") as HTMLInputElement;
const saveBtn = document.getElementById("save")!;
const statusEl = document.getElementById("status")!;
const goldenCountEl = document.getElementById("goldenCount")!;
const exportGoldenBtn = document.getElementById("exportGolden")!;
const clearGoldenBtn = document.getElementById("clearGolden")!;

versionEl.textContent = chrome.runtime.getManifest().version;

async function refreshGoldenCount(): Promise<void> {
  const records = await getGoldenSetRecords();
  goldenCountEl.textContent = `已記錄 ${records.length} 筆（上限 500）`;
}

chrome.storage.sync.get(["apiBaseUrl"], (stored) => {
  apiInput.value = stored.apiBaseUrl ?? DEFAULT_SETTINGS.apiBaseUrl;
});

void refreshGoldenCount();

saveBtn.addEventListener("click", async () => {
  const apiBaseUrl = apiInput.value.trim() || DEFAULT_SETTINGS.apiBaseUrl;
  await chrome.storage.sync.set({ apiBaseUrl });
  statusEl.hidden = false;
  statusEl.textContent = "已儲存";
  setTimeout(() => {
    statusEl.hidden = true;
  }, 2000);
});

exportGoldenBtn.addEventListener("click", async () => {
  const count = await exportGoldenSetCsv();
  statusEl.hidden = false;
  statusEl.textContent =
    count > 0 ? `已下載 ${count} 筆 CSV` : "尚無紀錄可匯出";
  setTimeout(() => {
    statusEl.hidden = true;
  }, 2500);
});

clearGoldenBtn.addEventListener("click", async () => {
  if (!confirm("確定要清除所有 Golden Set 採樣紀錄？")) return;
  await clearGoldenSetRecords();
  await refreshGoldenCount();
  statusEl.hidden = false;
  statusEl.textContent = "已清除紀錄";
  setTimeout(() => {
    statusEl.hidden = true;
  }, 2000);
});
