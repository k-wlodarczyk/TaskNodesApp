import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app";
import { createRateLimiter } from "../src/middlewares/rateLimit";

describe("app hardening", () => {
  it("does not expose the X-Powered-By header", async () => {
    const res = await request(app).get("/health");

    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("sets security headers from helmet", async () => {
    const res = await request(app).get("/health");

    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app)
      .post("/workspaces")
      .set("Content-Type", "application/json")
      .send('{"name":');

    expect(res.status).toBe(400);
  });

  it("returns 413 for a body larger than the limit", async () => {
    const res = await request(app)
      .post("/workspaces")
      .set("Content-Type", "application/json")
      .send(JSON.stringify({ name: "a".repeat(200 * 1024) }));

    expect(res.status).toBe(413);
  });
});

describe("rate limiter", () => {
  it("returns 429 once the limit is exceeded", async () => {
    const limited = express();
    limited.use(createRateLimiter({ windowMs: 60_000, max: 2 }));
    limited.get("/", (_req, res) => {
      res.json({ status: "success" });
    });

    expect((await request(limited).get("/")).status).toBe(200);
    expect((await request(limited).get("/")).status).toBe(200);
    expect((await request(limited).get("/")).status).toBe(429);
  });
});
