import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { errorHandler } from "./utils/errors.js";
import { ensureUploadDir } from "./utils/upload.js";

import { authRouter } from "./routes/authRoutes.js";
import { resumeRouter } from "./routes/resumeRoutes.js";
import { quizRouter } from "./routes/quizRoutes.js";
import { dashboardRouter } from "./routes/dashboardRoutes.js";

// ───────────────────────── APP ─────────────────────────

const app = express();

// ── Security ──
app.use(helmet());
app.use(
  cors({
    origin: [env.CLIENT_URL, "https://taxation-dive-wilderness-will.trycloudflare.com"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ── Rate limiting ──
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min
    max: env.isDev ? 9999 : 100,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

// ── Body parsing ──
app.use(compression());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Static uploads ──
const uploadDir = ensureUploadDir();
app.use("/uploads", express.static(uploadDir));

// ── API routes ──
app.use("/api/auth", authRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/quiz", quizRouter);
app.use("/api/dashboard", dashboardRouter);

// ── Health check ──
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "InterviewForge AI server is running" });
});

// ── 404 ──
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ── Error handler ──
app.use(errorHandler);

// ───────────────────────── START ─────────────────────────

const PORT = env.PORT;

app.listen(PORT, () => {
  logger.info(`Server running at http://localhost:${PORT}`);
  logger.info(`Environment: ${env.NODE_ENV}`);
  logger.info(`Client URL: ${env.CLIENT_URL}`);
  logger.info(`Gemini API: ${env.GEMINI_API_KEY ? "enabled" : "mock fallback"}`);
});

export default app;
