import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app";
import { authHeader } from "./auth";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
const MISSING_ID = "64b000000000000000000099";

const SHORT_ID = expect.stringMatching(/^[a-z0-9]{8}$/);

async function createWorkspace(name: string, userId = USER_ID) {
  return request(app)
    .post("/workspaces")
    .set(await authHeader(userId))
    .send({ name });
}

async function getWorkspaces(userId = USER_ID) {
  return request(app)
    .get("/workspaces")
    .set(await authHeader(userId));
}

async function renameWorkspace(id: string, name: unknown, userId = USER_ID) {
  return request(app)
    .patch(`/workspaces/${id}`)
    .set(await authHeader(userId))
    .send({ name });
}

describe("workspaces", () => {
  describe("GET /workspaces", () => {
    it("returns an empty list for a new user", async () => {
      const res = await getWorkspaces();

      expect(res.status).toBe(200);
      expect(res.body.data.workspaces).toEqual([]);
    });

    it("returns only the user's workspaces with their role", async () => {
      await createWorkspace("Work");
      await createWorkspace("Home");
      await createWorkspace("Foreign", OTHER_USER_ID);

      const res = await getWorkspaces();

      expect(res.body.data.workspaces).toEqual([
        {
          _id: expect.any(String),
          shortId: SHORT_ID,
          name: "Work",
          role: "owner",
        },
        {
          _id: expect.any(String),
          shortId: SHORT_ID,
          name: "Home",
          role: "owner",
        },
      ]);
    });

    it("returns 401 without a token", async () => {
      const res = await request(app).get("/workspaces");

      expect(res.status).toBe(401);
    });
  });

  describe("POST /workspaces", () => {
    it("creates a workspace owned by the creator", async () => {
      const res = await createWorkspace("  Work  ");

      expect(res.status).toBe(201);
      expect(res.body.data.workspace).toEqual({
        _id: expect.any(String),
        shortId: SHORT_ID,
        name: "Work",
        role: "owner",
      });
    });

    it("rejects a name the user already uses", async () => {
      await createWorkspace("Home");

      const res = await createWorkspace("  Home  ");
      const list = await getWorkspaces();

      expect(res.status).toBe(409);
      expect(list.body.data.workspaces).toHaveLength(1);
    });

    it("lets different users use the same name", async () => {
      const first = await createWorkspace("Home", OTHER_USER_ID);
      const second = await createWorkspace("Home");

      expect(second.status).toBe(201);
      expect(second.body.data.workspace.shortId).not.toBe(
        first.body.data.workspace.shortId,
      );
    });

    it.each([
      ["missing", undefined],
      ["blank", "   "],
      ["not a string", { $ne: "" }],
    ])("rejects a %s name", async (_case, name) => {
      const res = await request(app)
        .post("/workspaces")
        .set(await authHeader(USER_ID))
        .send({ name });

      expect(res.status).toBe(400);
    });

    it("rejects a name longer than 100 characters", async () => {
      const res = await createWorkspace("a".repeat(101));

      expect(res.status).toBe(400);
    });
  });

  describe("PATCH /workspaces/:id", () => {
    it("renames a workspace and keeps its short id", async () => {
      const created = await createWorkspace("Work");
      const { _id: id, shortId } = created.body.data.workspace;

      const res = await renameWorkspace(id, "Job");

      expect(res.status).toBe(200);
      expect(res.body.data.workspace.name).toBe("Job");
      expect(res.body.data.workspace.shortId).toBe(shortId);
    });

    it("rejects a name used by another workspace of the user", async () => {
      await createWorkspace("Home");
      const created = await createWorkspace("Work");
      const id = created.body.data.workspace._id;

      const res = await renameWorkspace(id, "Home");
      const list = await getWorkspaces();

      expect(res.status).toBe(409);
      expect(list.body.data.workspaces[1].name).toBe("Work");
    });

    it("accepts the workspace's current name", async () => {
      const created = await createWorkspace("Work");
      const id = created.body.data.workspace._id;

      const res = await renameWorkspace(id, "Work");

      expect(res.status).toBe(200);
    });

    it("returns 404 for a workspace of another user and keeps its name", async () => {
      const created = await createWorkspace("Foreign", OTHER_USER_ID);
      const id = created.body.data.workspace._id;

      const res = await renameWorkspace(id, "Hacked");
      const otherList = await getWorkspaces(OTHER_USER_ID);

      expect(res.status).toBe(404);
      expect(otherList.body.data.workspaces[0].name).toBe("Foreign");
    });

    it("returns 404 for a missing workspace", async () => {
      const res = await renameWorkspace(MISSING_ID, "Job");

      expect(res.status).toBe(404);
    });

    it("rejects an invalid workspace id", async () => {
      const res = await renameWorkspace("abc", "Job");

      expect(res.status).toBe(400);
    });
  });
});
