import { Router } from "express";
import { isMockMode } from "../services/match.js";
import { isPaApiConfigured } from "../services/pa-api.js";

const VERSION = "0.1.0";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({
    status: "ok",
    version: VERSION,
    mock_mode: isMockMode(),
    pa_api_configured: isPaApiConfigured(),
    timestamp: new Date().toISOString(),
  });
});
