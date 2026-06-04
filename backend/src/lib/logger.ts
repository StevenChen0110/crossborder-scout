const isDev =
  process.env.NODE_ENV !== "production" || process.env.LOG_LEVEL === "debug";

export function logInfo(message: string, meta?: Record<string, unknown>): void {
  if (meta) {
    console.info(`[crossborder] ${message}`, JSON.stringify(meta));
  } else {
    console.info(`[crossborder] ${message}`);
  }
}

export function logDebug(message: string, meta?: Record<string, unknown>): void {
  if (!isDev) return;
  if (meta) {
    console.debug(`[crossborder:debug] ${message}`, JSON.stringify(meta));
  } else {
    console.debug(`[crossborder:debug] ${message}`);
  }
}

export function logWarn(message: string, meta?: Record<string, unknown>): void {
  if (meta) {
    console.warn(`[crossborder] ${message}`, JSON.stringify(meta));
  } else {
    console.warn(`[crossborder] ${message}`);
  }
}
