import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { matchRouter } from "./routes/match.js";
import { healthRouter } from "./routes/health.js";
import { feedbackRouter } from "./routes/feedback.js";
import { eventsRouter } from "./routes/events.js";
import { buildCorsOptions } from "./lib/cors.js";
import { logInfo } from "./lib/logger.js";

const PORT = parseInt(process.env.PORT ?? "3000", 10);

const app = express();

app.use(cors(buildCorsOptions()));
app.use(express.json({ limit: "32kb" }));

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "rate_limit_exceeded" },
  }),
);

app.use("/v1/health", healthRouter);
app.use("/v1/match", matchRouter);
app.use("/v1/feedback", feedbackRouter);
app.use("/v1/events", eventsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "not_found" });
});

app.listen(PORT, () => {
  logInfo(`API listening on http://localhost:${PORT}`, {
    mockMode: process.env.MOCK_MODE === "true",
    paApiConfigured: Boolean(
      (process.env.AMAZON_PA_API_ACCESS_KEY || process.env.AMAZON_ACCESS_KEY) &&
        (process.env.AMAZON_PA_API_SECRET_KEY || process.env.AMAZON_SECRET_KEY) &&
        (process.env.AMAZON_PA_API_PARTNER_TAG || process.env.AMAZON_PARTNER_TAG),
    ),
    nodeEnv: process.env.NODE_ENV ?? "development",
  });
});
