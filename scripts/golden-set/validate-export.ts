#!/usr/bin/env npx tsx
/**
 * Golden Set 导出 CSV 质量闸门：GTIN 命中率 ≥ 85%（可配置）。
 *
 * 用法：
 *   npx tsx scripts/golden-set/validate-export.ts path/to/export.csv
 *   npx tsx scripts/golden-set/validate-export.ts --gate 0.85 data/golden-set-sample.csv
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isValidGtinChecksum, normalizeGtin } from "@crossborder-scout/shared";

const DEFAULT_GATE = 0.85;

function parseArgs(argv: string[]): { csvPath: string; gate: number } {
  let gate = DEFAULT_GATE;
  const paths: string[] = [];
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--gate" && argv[i + 1]) {
      gate = parseFloat(argv[++i]);
      continue;
    }
    paths.push(argv[i]);
  }
  if (paths.length === 0) {
    console.error("用法: validate-export.ts [--gate 0.85] <export.csv>");
    process.exit(2);
  }
  return { csvPath: resolve(paths[0]), gate };
}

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

function rowHasValidGtin(twGtin: string): boolean {
  const raw = twGtin.trim();
  if (!raw || raw === "missing") return false;
  const parts = raw.split("|").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return false;
  return parts.every((p) => {
    const n = normalizeGtin(p);
    return n !== null && isValidGtinChecksum(n);
  });
}

function main(): void {
  const { csvPath, gate } = parseArgs(process.argv);
  const text = readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");
  const rows = parseCsv(text);
  if (rows.length < 2) {
    console.error("CSV 无数据行");
    process.exit(2);
  }

  const header = rows[0];
  const gtinIdx = header.indexOf("tw_gtin");
  if (gtinIdx < 0) {
    console.error("缺少 tw_gtin 列");
    process.exit(2);
  }

  const dataRows = rows.slice(1).filter((r) => r.some((c) => c.trim()));
  const total = dataRows.length;
  let hit = 0;
  let validChecksum = 0;

  for (const r of dataRows) {
    const gtinCell = r[gtinIdx] ?? "";
    if (gtinCell && gtinCell !== "missing") hit++;
    if (rowHasValidGtin(gtinCell)) validChecksum++;
  }

  const hitRate = total > 0 ? hit / total : 0;
  const validRate = total > 0 ? validChecksum / total : 0;
  const pass = hitRate >= gate;

  console.log("\n=== Golden Set 导出验证 ===\n");
  console.log(`文件: ${csvPath}`);
  console.log(`记录数: ${total}`);
  console.log(`GTIN 非空命中率: ${(hitRate * 100).toFixed(1)}% (${hit}/${total})`);
  console.log(`有效 checksum 占比: ${(validRate * 100).toFixed(1)}% (${validChecksum}/${total})`);
  console.log(`闸门: ${(gate * 100).toFixed(0)}%`);
  console.log(`结果: ${pass ? "PASS ✓" : "FAIL ✗"}\n`);

  process.exit(pass ? 0 : 1);
}

main();
