import { Router } from "express";
import { z } from "zod";
import { join } from "node:path";
import { appendJsonl } from "../lib/jsonl.js";
import { logDebug } from "../lib/logger.js";

const feedbackSchema = z.object({
  gtin: z.string().optional(),
  source_site: z.enum(["pchome", "momo"]).optional(),
  product_url: z.string().url().optional(),
  issue_type: z.enum(["wrong_match", "missing_gtin", "wrong_price", "other"]),
  notes: z.string().max(2000).optional(),
});

const FEEDBACK_FILE =
  process.env.FEEDBACK_FILE ?? join(process.cwd(), "data", "feedback", "feedback.jsonl");

export const feedbackRouter = Router();

feedbackRouter.post("/", (req, res) => {
  const parsed = feedbackSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "invalid_request",
      details: parsed.error.flatten(),
    });
    return;
  }

  const entry = {
    ...parsed.data,
    received_at: new Date().toISOString(),
  };
  appendJsonl(FEEDBACK_FILE, entry);
  logDebug("feedback", { issue_type: entry.issue_type });

  res.status(201).json({
    status: "received",
  });
});
