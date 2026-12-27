import express, { type RequestHandler } from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import workspaceRoutes from "./routes/workspaceRoutes";
import nodeRoutes from "./routes/nodeRoutes";
import taskRoutes from "./routes/taskRoutes";
import { AppError } from "./utils/AppError";
import { requireAuth } from "./middlewares/requireAuth";
import { errorHandler } from "./middlewares/errorHandler";
import { createRateLimiter } from "./middlewares/rateLimit";

const app = express();

app.disable("x-powered-by");

if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "100kb" }));

const passThrough: RequestHandler = (_req, _res, next) => next();
const rateLimiter: RequestHandler =
  process.env.NODE_ENV === "test" || process.env.RATE_LIMIT_DISABLED === "true"
    ? passThrough
    : createRateLimiter({
        windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
        max: Number(process.env.RATE_LIMIT_MAX) || 300,
      });

app.use("/workspaces", rateLimiter, requireAuth, workspaceRoutes);
app.use("/nodes", rateLimiter, requireAuth, nodeRoutes);
app.use("/tasks", rateLimiter, requireAuth, taskRoutes);

app.get("/health", (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? "ok" : "fail",
    db: dbUp ? "up" : "down",
  });
});

app.use((req) => {
  throw new AppError(`Cannot find ${req.method} ${req.originalUrl}`, 404);
});

app.use(errorHandler);

export default app;
