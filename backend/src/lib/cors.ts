import type { CorsOptions } from "cors";

/**
 * CORS：开发允许 chrome-extension://*；生产用 EXTENSION_ID 白名单。
 * 另可通过 CORS_ORIGINS 逗号分隔追加来源。
 */
export function buildCorsOptions(): CorsOptions {
  const extra = process.env.CORS_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  const extensionId = process.env.EXTENSION_ID?.trim();
  const isDev = process.env.NODE_ENV !== "production";

  const allowed = new Set<string>(extra);
  if (extensionId) {
    allowed.add(`chrome-extension://${extensionId}`);
  }

  if (allowed.size === 0 && isDev) {
    return {
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (
          origin.startsWith("chrome-extension://") ||
          origin.startsWith("http://localhost") ||
          origin.startsWith("http://127.0.0.1")
        ) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ["GET", "POST", "OPTIONS"],
    };
  }

  if (allowed.size === 0) {
    return { origin: false, methods: ["GET", "POST", "OPTIONS"] };
  }

  return {
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      callback(null, allowed.has(origin));
    },
    methods: ["GET", "POST", "OPTIONS"],
  };
}
