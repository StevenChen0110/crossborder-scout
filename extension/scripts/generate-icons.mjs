import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, "..", "icons");
mkdirSync(iconsDir, { recursive: true });

const BRAND_BG = [37, 99, 235]; // blue-600
const BRAND_FG = [245, 158, 11]; // amber-500 "CB" block

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    }
  }
  return ~c >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crc]);
}

function setPixel(buf, size, x, y, r, g, b) {
  const o = 1 + y * size * 3 + x * 3;
  buf[o] = r;
  buf[o + 1] = g;
  buf[o + 2] = b;
}

function createCbIconPng(size) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;

  const row = Buffer.alloc(1 + size * 3);
  const rawRows = [];
  const margin = Math.max(1, Math.floor(size * 0.12));
  const inner = size - margin * 2;
  const block = Math.floor(inner * 0.55);
  const bx = margin + Math.floor((inner - block) / 2);
  const by = margin + Math.floor((inner - block) / 2);

  for (let y = 0; y < size; y++) {
    row.fill(0);
    row[0] = 0;
    for (let x = 0; x < size; x++) {
      const inBlock =
        x >= bx && x < bx + block && y >= by && y < by + block;
      const [r, g, b] = inBlock ? BRAND_FG : BRAND_BG;
      setPixel(row, size, x, y, r, g, b);
    }
    rawRows.push(Buffer.from(row));
  }

  const raw = Buffer.concat(rawRows);
  const idat = deflateSync(raw);

  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const size of [16, 48, 128]) {
  writeFileSync(
    join(iconsDir, `icon${size}.png`),
    createCbIconPng(size),
  );
}
console.log("Icons generated (16/48/128)");
