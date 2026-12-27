import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app";
import { authHeader } from "./auth";
import { createWorkspace } from "./helpers";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";

async function createNode(
  workspaceId: string,
  body: object,
  userId = USER_ID,
) {
  return request(app)
    .post(`/workspaces/${workspaceId}/nodes`)
    .set(await authHeader(userId))
    .send(body);
}

async function getNodeNames(workspaceId: string) {
  const res = await request(app)
    .get(`/workspaces/${workspaceId}/nodes`)
    .set(await authHeader(USER_ID));

  return res.body.data.nodes.map((n: { name: string }) => n.name);
}

describe("nodes in workspaces", () => {
  describe("create and list", () => {
    it("creates a node in the workspace", async () => {
      const workspaceId = await createWorkspace("Work", USER_ID);

      const res = await createNode(workspaceId, { name: "Project" });

      expect(res.status).toBe(201);
      expect(res.body.data.node).toMatchObject({
        name: "Project",
        workspaceId,
        depth: 0,
      });
    });

    it("gives each node a unique short id", async () => {
      const workspaceId = await createWorkspace("Work", USER_ID);

      const first = await createNode(workspaceId, { name: "Project" });
      const second = await createNode(workspaceId, { name: "Garden" });

      expect(first.body.data.node.shortId).toMatch(/^[a-z0-9]{8}$/);
      expect(second.body.data.node.shortId).toMatch(/^[a-z0-9]{8}$/);
      expect(first.body.data.node.shortId).not.toBe(
        second.body.data.node.shortId,
      );
    });

    it("lists only the nodes of the given workspace", async () => {
      const work = await createWorkspace("Work", USER_ID);
      const home = await createWorkspace("Home", USER_ID);
      await createNode(work, { name: "Project" });
      await createNode(home, { name: "Garden" });

      expect(await getNodeNames(work)).toEqual(["Project"]);
    });

    it("allows the same name in different workspaces", async () => {
      const work = await createWorkspace("Work", USER_ID);
      const home = await createWorkspace("Home", USER_ID);
      await createNode(work, { name: "Inbox" });

      const res = await createNode(home, { name: "Inbox" });

      expect(res.status).toBe(201);
    });

    it("rejects a parent from another workspace", async () => {
      const work = await createWorkspace("Work", USER_ID);
      const home = await createWorkspace("Home", USER_ID);
      const parent = await createNode(home, { name: "Garden" });

      const res = await createNode(work, {
        name: "Child",
        parentId: parent.body.data.node._id,
      });

      expect(res.status).toBe(404);
      expect(await getNodeNames(work)).toEqual([]);
    });

    it("rejects a non-string parentId", async () => {
      const work = await createWorkspace("Work", USER_ID);

      const res = await createNode(work, {
        name: "Child",
        parentId: { $ne: null },
      });

      expect(res.status).toBe(400);
      expect(await getNodeNames(work)).toEqual([]);
    });
  });

  describe("access", () => {
    it("returns 404 for a workspace of another user", async () => {
      const foreign = await createWorkspace("Foreign", OTHER_USER_ID);

      const create = await createNode(foreign, { name: "Hack" });
      const list = await request(app)
        .get(`/workspaces/${foreign}/nodes`)
        .set(await authHeader(USER_ID));

      expect(create.status).toBe(404);
      expect(list.status).toBe(404);
    });

    it("returns 404 when renaming a node of another user", async () => {
      const foreign = await createWorkspace("Foreign", OTHER_USER_ID);
      const node = await createNode(foreign, { name: "Private" }, OTHER_USER_ID);

      const res = await request(app)
        .patch(`/nodes/${node.body.data.node._id}`)
        .set(await authHeader(USER_ID))
        .send({ name: "Hacked" });

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Node not found");
    });
  });

  describe("rename and reorder", () => {
    it("renames a node", async () => {
      const work = await createWorkspace("Work", USER_ID);
      const node = await createNode(work, { name: "Project" });

      const res = await request(app)
        .patch(`/nodes/${node.body.data.node._id}`)
        .set(await authHeader(USER_ID))
        .send({ name: "Renamed" });

      expect(res.status).toBe(200);
      expect(await getNodeNames(work)).toEqual(["Renamed"]);
    });

    it("reorders root nodes within the workspace", async () => {
      const work = await createWorkspace("Work", USER_ID);
      const a = await createNode(work, { name: "A" });
      const b = await createNode(work, { name: "B" });

      const res = await request(app)
        .patch(`/workspaces/${work}/nodes/reorder`)
        .set(await authHeader(USER_ID))
        .send({
          reorderedIds: [b.body.data.node._id, a.body.data.node._id],
        });

      expect(res.status).toBe(200);
      expect(await getNodeNames(work)).toEqual(["B", "A"]);
    });

    it("rejects a non-string parentId on reorder", async () => {
      const work = await createWorkspace("Work", USER_ID);

      const res = await request(app)
        .patch(`/workspaces/${work}/nodes/reorder`)
        .set(await authHeader(USER_ID))
        .send({ parentId: { $ne: null }, reorderedIds: [] });

      expect(res.status).toBe(400);
    });
  });
});
