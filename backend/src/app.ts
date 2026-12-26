import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import workspaceRoutes from "./routes/workspaceRoutes";
import nodeRoutes from "./routes/nodeRoutes";
import taskRoutes from "./routes/taskRoutes";
import { AppError } from "./utils/AppError";
import { requireAuth } from "./middlewares/requireAuth";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  }),
);

app.use(express.json());

app.use("/workspaces", requireAuth, workspaceRoutes);
app.use("/nodes", requireAuth, nodeRoutes);
app.use("/tasks", requireAuth, taskRoutes);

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
