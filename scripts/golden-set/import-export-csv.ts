#!/usr/bin/env npx tsx
/**
 * 将扩展导出的 Golden Set CSV 合并进 data/golden-set-merged.csv
 *
 * 用法：
 *   npx tsx scripts/golden-set/import-export-csv.ts path/to/golden-set-export.csv
 *   npm run golden-set:merge -- path/to/export.csv
 *
 * 85% GTIN 闸门需真实浏览器会话（PChome CSR + 429）；CI 无法替代人工浏览。
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, "..", "..");
const DEFAULT_OUT = join(repoRoot, "data", "golden-set-merged.csv");

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      continue;
    }
    if (ch === ",") {
      row.push(cell);
      cell = "";
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
      continue;
    }
    cell += ch;
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function rowsToCsv(rows: string[][]): string {
  return rows.map((r) => r.map(escapeCsvCell).join(",")).join("\n");
}

function urlKey(url: string): string {
  try {
    const u = new URL(url.trim());
    return `${u.hostname}${u.pathname}`;
  } catch {
    return url.trim();
  }
}

function main(): void {
  const exportPath = process.argv[2];
  if (!exportPath) {
    console.error("用法: import-export-csv.ts <extension-export.csv> [output.csv]");
    process.exit(2);
  }

  const outPath = resolve(process.argv[3] ?? DEFAULT_OUT);
  const importPath = resolve(exportPath);
  const importText = readFileSync(importPath, "utf8").replace(/^\uFEFF/, "");
  const importRows = parseCsv(importText);
  if (importRows.length < 2) {
    console.error("导入 CSV 无数据行");
    process.exit(2);
  }

  const header = importRows[0];
  const urlIdx = header.indexOf("tw_product_url");
  if (urlIdx < 0) {
    console.error("缺少 tw_product_url 列");
    process.exit(2);
  }

  let merged: string[][] = [];
  if (existsSync(outPath)) {
    const existing = readFileSync(outPath, "utf8").replace(/^\uFEFF/, "");
    merged = parseCsv(existing);
  } else {
    merged = [header];
    mkdirSync(dirname(outPath), { recursive: true });
  }

  if (merged.length === 0) merged = [header];
  const mergedHeader = merged[0];
  if (mergedHeader.join(",") !== header.join(",")) {
    console.warn("警告: 表头与既有 merged 不完全一致，以导入文件表头为准");
    merged = [header, ...merged.slice(1)];
  }

  const urlCol = mergedHeader.indexOf("tw_product_url");
  const index = new Map<string, number>();
  for (let i = 1; i < merged.length; i++) {
    const u = merged[i][urlCol] ?? "";
    if (u) index.set(urlKey(u), i);
  }

  let added = 0;
  let updated = 0;
  for (const row of importRows.slice(1)) {
    if (!row.some((c) => c.trim())) continue;
    const key = urlKey(row[urlIdx] ?? "");
    if (!key) continue;
    const existingIdx = index.get(key);
    if (existingIdx !== undefined) {
      merged[existingIdx] = row;
      updated++;
    } else {
      merged.push(row);
      index.set(key, merged.length - 1);
      added++;
    }
  }

  writeFileSync(outPath, "\uFEFF" + rowsToCsv(merged) + "\n", "utf8");
  console.log(`\n合并完成 → ${outPath}`);
  console.log(`新增: ${added}，更新: ${updated}，合计: ${merged.length - 1} 行`);
  console.log(
    "\n提示: 85% 闸门请用 npm run golden-set:validate -- <csv>",
  );
  console.log(
    "PChome 实页 GTIN 需在浏览器中打开商品页（扩展自动采样或 Ctrl+Shift+G 导出）；CI 无法绕过 PChome 429。\n",
  );
}

main();
