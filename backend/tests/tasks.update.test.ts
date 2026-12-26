import request from "supertest";
import app from "../src/app";
import { beforeEach, describe, expect, it } from "vitest";
import { authHeader } from "./auth";
import { createWorkspace, ensureWorkspace } from "./helpers";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
const MISSING_ID = "64b0000000000000000000ff";

async function createNode(name: string, userId = USER_ID) {
  const workspaceId = await ensureWorkspace(userId);
  const res = await request(app)
    .post(`/workspaces/${workspaceId}/nodes`)
    .set(await authHeader(userId))
    .send({ name });

  return res.body.data.node._id as string;
}

async function createTask(nodeId: string, body: Record<string, unknown>) {
  const res = await request(app)
    .post("/tasks")
    .set(await authHeader(USER_ID))
    .send({ nodeId, ...body });

  return res.body.data.task;
}

async function patchTask(taskId: string, body: unknown, userId = USER_ID) {
  return request(app)
    .patch(`/tasks/${taskId}`)
    .set(await authHeader(userId))
    .send(body as object);
}

describe("PATCH /tasks/:id", () => {
  let nodeId: string;
  let task: { _id: string; updatedAt: string };

  beforeEach(async () => {
    nodeId = await createNode("Work");
    task = await createTask(nodeId, {
      title: "Buy milk",
      description: "2 litres",
      deadline: "2026-12-10T22:59:00Z",
    });
  });

  describe("success", () => {
    it("updates only the fields that are sent", async () => {
      const res = await patchTask(task._id, { status: "in_progress" });

      expect(res.status).toBe(200);
      expect(res.body.data.task).toMatchObject({
        status: "in_progress",
        title: "Buy milk",
        description: "2 litres",
        deadline: "2026-12-10T22:59:00.000Z",
      });
    });

    it("persists the change", async () => {
      await patchTask(task._id, { title: "Buy bread" });

      const res = await request(app)
        .get("/tasks")
        .query({ nodeId })
        .set(await authHeader(USER_ID));

      expect(res.body.data.tasks[0].title).toBe("Buy bread");
    });

    it("trims the title", async () => {
      const res = await patchTask(task._id, { title: "  Buy bread " });

      expect(res.status).toBe(200);
      expect(res.body.data.task.title).toBe("Buy bread");
    });

    it("removes the deadline with null", async () => {
      const res = await patchTask(task._id, { deadline: null });

      expect(res.status).toBe(200);
      expect(res.body.data.task.deadline).toBeNull();
    });

    it("moves the task to the end of another node", async () => {
      const otherNodeId = await createNode("Home");
      await createTask(otherNodeId, { title: "Clean kitchen" });

      const res = await patchTask(task._id, { nodeId: otherNodeId });

      expect(res.status).toBe(200);
      expect(res.body.data.task.nodeId).toBe(otherNodeId);
      expect(res.body.data.task.order).toBe(1);
    });

    it("does not write when the values are unchanged", async () => {
      const res = await patchTask(task._id, {
        title: "Buy milk",
        status: "to_do",
      });

      expect(res.status).toBe(200);
      expect(res.body.data.task.updatedAt).toBe(task.updatedAt);
    });

    it("ignores fields that are not editable", async () => {
      const res = await patchTask(task._id, {
        title: "Buy bread",
        createdBy: OTHER_USER_ID,
        order: 99,
      });

      expect(res.status).toBe(200);
      expect(res.body.data.task.createdBy).toBe(USER_ID);
      expect(res.body.data.task.order).toBe(0);
    });

    it("updates the deadline", async () => {
      const res = await patchTask(task._id, {
        deadline: "2026-12-10T08:30:00Z",
      });

      expect(res.status).toBe(200);
      expect(res.body.data.task.deadline).toBe("2026-12-10T08:30:00.000Z");
    });

    it("stores a deadline with an offset as UTC", async () => {
      const res = await patchTask(task._id, {
        deadline: "2026-12-10T09:30:00+01:00",
      });

      expect(res.status).toBe(200);
      expect(res.body.data.task.deadline).toBe("2026-12-10T08:30:00.000Z");
    });

    it("sets a deadline on a task without one", async () => {
      const noDeadline = await createTask(nodeId, { title: "Call mom" });
      expect(noDeadline.deadline).toBeNull();

      const res = await patchTask(noDeadline._id, {
        deadline: "2026-12-10T08:30:00Z",
      });

      expect(res.status).toBe(200);
      expect(res.body.data.task.deadline).toBe("2026-12-10T08:30:00.000Z");
    });
  });

  describe("validation (400)", () => {
    it.each([
      ["empty body", {}],
      ["only unknown fields", { titel: "Typo" }],
      ["empty title", { title: "" }],
      ["whitespace title", { title: "   " }],
      ["title over 200 characters", { title: "a".repeat(201) }],
      ["description not a string", { description: 123 }],
      ["unknown status", { status: "blocked" }],
      ["deadline without time", { deadline: "2026-12-10" }],
      ["deadline without timezone", { deadline: "2026-12-10T22:59:00" }],
      ["nodeId as an operator", { nodeId: { $ne: null } }],
      ["invalid nodeId format", { nodeId: "abc" }],
    ])("rejects %s", async (_case, body) => {
      const res = await patchTask(task._id, body);

      expect(res.status).toBe(400);
      expect(res.body.status).toBe("fail");
    });

    it("rejects an invalid task id format", async () => {
      const res = await patchTask("abc", { title: "Buy bread" });

      expect(res.status).toBe(400);
    });
  });

  describe("access", () => {
    it("returns 401 without a token", async () => {
      const res = await request(app)
        .patch(`/tasks/${task._id}`)
        .send({ title: "Buy bread" });

      expect(res.status).toBe(401);
    });

    it("returns 404 for a task of another user", async () => {
      const res = await patchTask(task._id, { title: "Hack" }, OTHER_USER_ID);

      expect(res.status).toBe(404);
    });

    it("returns 404 for a task that does not exist", async () => {
      const res = await patchTask(MISSING_ID, { title: "Buy bread" });

      expect(res.status).toBe(404);
    });

    it("returns 404 when moving to a node of another user", async () => {
      const foreignNodeId = await createNode("Private", OTHER_USER_ID);

      const res = await patchTask(task._id, { nodeId: foreignNodeId });

      expect(res.status).toBe(404);
    });

    it("returns 404 when moving to a node in another workspace and keeps the task", async () => {
      const homeId = await createWorkspace("Home", USER_ID);
      const homeNode = await request(app)
        .post(`/workspaces/${homeId}/nodes`)
        .set(await authHeader(USER_ID))
        .send({ name: "Garden" });

      const res = await patchTask(task._id, {
        nodeId: homeNode.body.data.node._id,
      });
      const tasks = await request(app)
        .get("/tasks")
        .query({ nodeId })
        .set(await authHeader(USER_ID));

      expect(res.status).toBe(404);
      expect(tasks.body.data.tasks[0]._id).toBe(task._id);
    });
  });

  describe("conflicts (409)", () => {
    it("rejects a title used by another task in the node", async () => {
      await createTask(nodeId, { title: "Pay bills" });

      const res = await patchTask(task._id, { title: "Pay bills" });

      expect(res.status).toBe(409);
    });

    it("rejects a move to a node with the same title", async () => {
      const otherNodeId = await createNode("Home");
      await createTask(otherNodeId, { title: "Buy milk" });

      const res = await patchTask(task._id, { nodeId: otherNodeId });

      expect(res.status).toBe(409);
    });
  });
});
