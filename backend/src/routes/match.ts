import { Router } from "express";
import { z } from "zod";
import { matchProduct, shouldUseMockFromRequest } from "../services/match.js";

const matchSchema = z.object({
  gtin: z.string().min(1),
  source_site: z.enum(["pchome", "momo"]),
  product_id: z.string().optional(),
});

export const matchRouter = Router();

matchRouter.post("/", async (req, res) => {
  const parsed = matchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "invalid_request",
      details: parsed.error.flatten(),
    });
    return;
  }

  try {
    const useMock = shouldUseMockFromRequest(req);
    const result = await matchProduct(parsed.data, { useMock });
    res.json(result);
  } catch (err) {
    console.error("match error:", err);
    res.status(500).json({
      match_level: "no_match",
      message: "尚無法取得日本官方價格：伺服器錯誤，請稍後重試",
    });
  }
});
