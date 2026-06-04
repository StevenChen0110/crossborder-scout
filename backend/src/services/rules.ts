import type { Warning } from "../types.js";

export const RULES_VERSION = "v0.1";

interface RuleContext {
  category?: string;
  voltage_jp?: string;
  voltage_tw?: string;
  parallel_import?: boolean;
}

const VOLTAGE_100V_MESSAGE =
  "此商品在日本為 100V，台灣電壓 110V 通常可用，請確認插頭型式與說明書。";

const PARALLEL_IMPORT_MESSAGE =
  "此商品可能為平行進口，台灣原廠保固可能不適用。";

const NO_WARRANTY_TW_MESSAGE =
  "日本購回可能無法享有台灣原廠保修，維修請自理。";

const APPLIANCE_CATEGORIES = new Set([
  "hair_dryer",
  "kitchen_appliance",
  "small_appliance",
  "beauty_appliance",
]);

export function evaluateRules(ctx: RuleContext): Warning[] {
  const warnings: Warning[] = [];

  if (ctx.voltage_jp === "100V" && ctx.voltage_tw === "110V") {
    warnings.push({
      code: "VOLTAGE_100V",
      severity: "warn",
      message: VOLTAGE_100V_MESSAGE,
    });
  }

  if (ctx.parallel_import) {
    warnings.push({
      code: "PARALLEL_IMPORT",
      severity: "warn",
      message: PARALLEL_IMPORT_MESSAGE,
    });
  }

  if (
    ctx.category &&
    APPLIANCE_CATEGORIES.has(ctx.category) &&
    !warnings.some((w) => w.code === "NO_WARRANTY_TW")
  ) {
    warnings.push({
      code: "NO_WARRANTY_TW",
      severity: "info",
      message: NO_WARRANTY_TW_MESSAGE,
    });
  }

  return warnings;
}
