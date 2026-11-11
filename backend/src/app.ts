import express from "express";
import mongoose from "mongoose";
import nodeRoutes from "./routes/nodeRoutes";

const app = express();

app.use(express.json());

app.use("/nodes", nodeRoutes);

app.get("/health", (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? "ok" : "fail",
    db: dbUp ? "up" : "down",
  });
});

export default app;
