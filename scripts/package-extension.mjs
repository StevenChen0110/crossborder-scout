#!/usr/bin/env node
/**
 * 打包 extension/dist 为 Chrome Web Store 上传用 zip
 * 用法：npm run package:extension
 */
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const distDir = join(root, "extension", "dist");
const outDir = join(root, "dist");
const outZip = join(outDir, "crossborder-scout-extension.zip");

if (!existsSync(join(distDir, "manifest.json"))) {
  console.error("缺少 extension/dist — 请先执行: npm run build:extension");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
execSync(`rm -f "${outZip}" && cd "${distDir}" && zip -qr "${outZip}" .`, {
  stdio: "inherit",
  shell: true,
});
console.log(`Extension package: ${outZip}`);
