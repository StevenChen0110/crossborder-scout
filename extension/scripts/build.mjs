import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const dist = join(root, "dist");

function loadEnvFile(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq < 0) continue;
    out[t.slice(0, eq).trim()] = t.slice(eq + 1).trim();
  }
  return out;
}

mkdirSync(dist, { recursive: true });
mkdirSync(join(dist, "icons"), { recursive: true });

const prodEnv = loadEnvFile(join(root, ".env.production"));
const apiBaseUrl =
  prodEnv.API_BASE_URL ?? process.env.API_BASE_URL ?? "http://localhost:3000";

const manifest = JSON.parse(
  readFileSync(join(root, "manifest.json"), "utf8"),
);
manifest.version = JSON.parse(
  readFileSync(join(root, "package.json"), "utf8"),
).version;

if (apiBaseUrl.startsWith("https://")) {
  try {
    const origin = new URL(apiBaseUrl).origin;
    const perm = `${origin}/*`;
    if (!manifest.host_permissions.includes(perm)) {
      manifest.host_permissions = [
        ...manifest.host_permissions.filter(
          (p) => !p.startsWith("https://") || p.includes("pchome.com.tw"),
        ),
        perm,
      ];
    }
  } catch {
    // keep default permissions
  }
}

const sharedPkg = join(root, "..", "packages", "shared", "src");

await esbuild.build({
  bundle: true,
  minify: false,
  sourcemap: true,
  target: "es2022",
  define: {
    __API_BASE_URL__: JSON.stringify(apiBaseUrl.replace(/\/$/, "")),
  },
  alias: {
    "@crossborder-scout/shared": join(sharedPkg, "index.ts"),
  },
  entryPoints: {
    content: join(root, "src/content.ts"),
    background: join(root, "src/background.ts"),
    popup: join(root, "src/popup.ts"),
  },
  outdir: dist,
  format: "esm",
});

writeFileSync(join(dist, "manifest.json"), JSON.stringify(manifest, null, 2));
copyFileSync(join(root, "popup.html"), join(dist, "popup.html"));
copyFileSync(join(root, "popup.css"), join(dist, "popup.css"));
for (const size of [16, 48, 128]) {
  copyFileSync(
    join(root, `icons/icon${size}.png`),
    join(dist, `icons/icon${size}.png`),
  );
}

console.log("Extension built → extension/dist");
