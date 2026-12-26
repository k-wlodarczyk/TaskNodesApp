import request from "supertest";
import { generateKeyPair } from "jose";
import { describe, expect, it } from "vitest";
import app from "../src/app";
import { authHeader, signToken } from "./auth";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";

function getWorkspacesWithToken(token: string) {
  return request(app).get("/workspaces").set("Authorization", `Bearer ${token}`);
}

describe("authentication", () => {
  it("accepts a valid token", async () => {
    const res = await getWorkspacesWithToken(await signToken(USER_ID));

    expect(res.status).toBe(200);
  });

  it("keeps /health public", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
  });

  it.each([
    ["no Authorization header", undefined],
    ["a non-Bearer scheme", "Basic abc"],
    ["an empty Bearer token", "Bearer "],
  ])("rejects %s", async (_case, header) => {
    const req = request(app).get("/workspaces");
    const res = await (header ? req.set("Authorization", header) : req);

    expect(res.status).toBe(401);
  });

  it("rejects an expired token", async () => {
    const expiredAt = Math.floor(Date.now() / 1000) - 60;
    const token = await signToken(USER_ID, { expiresAt: expiredAt });

    const res = await getWorkspacesWithToken(token);

    expect(res.status).toBe(401);
  });

  it("rejects a token from another issuer", async () => {
    const token = await signToken(USER_ID, {
      issuer: "https://other-project.supabase.co/auth/v1",
    });

    expect((await getWorkspacesWithToken(token)).status).toBe(401);
  });

  it("rejects a token for another audience", async () => {
    const token = await signToken(USER_ID, { audience: "anon" });

    expect((await getWorkspacesWithToken(token)).status).toBe(401);
  });

  it("rejects a token signed with another key", async () => {
    const { privateKey } = await generateKeyPair("ES256");
    const token = await signToken(USER_ID, { signingKey: privateKey });

    expect((await getWorkspacesWithToken(token)).status).toBe(401);
  });

  it("ignores the x-user-id header", async () => {
    await request(app)
      .post("/workspaces")
      .set(await authHeader(USER_ID))
      .set("x-user-id", OTHER_USER_ID)
      .send({ name: "Work" });

    const own = await request(app)
      .get("/workspaces")
      .set(await authHeader(USER_ID));
    const other = await request(app)
      .get("/workspaces")
      .set(await authHeader(OTHER_USER_ID));

    expect(own.body.data.workspaces).toHaveLength(1);
    expect(other.body.data.workspaces).toHaveLength(0);
  });
});
