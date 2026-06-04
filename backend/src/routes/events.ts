import { Router } from "express";
import { z } from "zod";
import { appendJsonl } from "../lib/jsonl.js";
import { logDebug } from "../lib/logger.js";
import { join } from "node:path";

const EVENTS_DIR = process.env.EVENTS_DIR ?? join(process.cwd(), "data", "events");
const EVENTS_FILE = join(EVENTS_DIR, "events.jsonl");

const eventSchema = z.object({
  name: z.enum([
    "card_shown",
    "affiliate_click",
    "feedback_submitted",
    "gtin_miss",
    "match_no_asin",
    "match_error",
    "gtin_ambiguous",
    "api_match",
  ]),
  ts: z.string().datetime().optional(),
  source_site: z.enum(["pchome", "momo"]).optional(),
  product_id: z.string().max(128).optional(),
  gtin_hash: z.string().max(64).optional(),
  match_level: z.string().max(32).optional(),
  meta: z.record(z.union([z.string(), z.number(), z.boolean()])).optional(),
});

const batchSchema = z.object({
  events: z.array(eventSchema).min(1).max(50),
});

export const eventsRouter = Router();

eventsRouter.post("/", (req, res) => {
  const isBatch = Array.isArray(req.body?.events);
  const parsed = isBatch
    ? batchSchema.safeParse(req.body)
    : z.object({ event: eventSchema }).safeParse({ event: req.body });

  if (!parsed.success) {
    res.status(400).json({
      error: "invalid_request",
      details: parsed.error.flatten(),
    });
    return;
  }

  const events = isBatch
    ? (parsed.data as z.infer<typeof batchSchema>).events
    : [(parsed.data as { event: z.infer<typeof eventSchema> }).event];

  const receivedAt = new Date().toISOString();
  const persist =
    process.env.EVENTS_PERSIST === "true" ||
    process.env.NODE_ENV === "production";

  for (const ev of events) {
    const row = {
      ...ev,
      ts: ev.ts ?? receivedAt,
      received_at: receivedAt,
    };
    logDebug("event", { name: ev.name, source_site: ev.source_site });
    if (persist) {
      appendJsonl(EVENTS_FILE, row);
    }
  }

  res.status(201).json({ status: "received", count: events.length });
});
