import request from "supertest";
import app from "../src/app";
import { beforeEach, describe, expect, it } from "vitest";

const USER_ID = "64b000000000000000000001";
const OTHER_USER_ID = "64b000000000000000000002";
const MISSING_ID = "64b0000000000000000000ff";

async function createNode(name: string, userId = USER_ID) {
  const res = await request(app)
    .post("/nodes")
    .set("x-user-id", userId)
    .send({ name });

  return res.body.data.node._id as string;
}

async function createTask(nodeId: string, title: string) {
  const res = await request(app)
    .post("/tasks")
    .set("x-user-id", USER_ID)
    .send({ nodeId, title });

  return res.body.data.task._id as string;
}

function deleteTask(taskId: string, userId = USER_ID) {
  return request(app).delete(`/tasks/${taskId}`).set("x-user-id", userId);
}

async function getTaskTitles(nodeId: string) {
  const res = await request(app)
    .get("/tasks")
    .set("x-user-id", USER_ID)
    .query({ nodeId });

  return res.body.data.tasks.map((t: { title: string }) => t.title);
}

describe("DELETE /tasks/:id", () => {
  let nodeId: string;
  let taskId: string;

  beforeEach(async () => {
    nodeId = await createNode("Work");
    taskId = await createTask(nodeId, "Buy milk");
  });

  describe("success", () => {
    it("returns 204 without a body", async () => {
      const res = await deleteTask(taskId);

      expect(res.status).toBe(204);
      expect(res.body).toEqual({});
    });

    it("removes only the deleted task", async () => {
      await createTask(nodeId, "Buy bread");

      await deleteTask(taskId);

      expect(await getTaskTitles(nodeId)).toEqual(["Buy bread"]);
    });

    it("allows reusing the title of a deleted task", async () => {
      await deleteTask(taskId);

      const res = await request(app)
        .post("/tasks")
        .set("x-user-id", USER_ID)
        .send({ nodeId, title: "Buy milk" });

      expect(res.status).toBe(201);
    });
  });

  describe("validation", () => {
    it("rejects an invalid task id format", async () => {
      const res = await deleteTask("abc");

      expect(res.status).toBe(400);
    });
  });

  describe("access", () => {
    it("returns 401 without x-user-id", async () => {
      const res = await request(app).delete(`/tasks/${taskId}`);

      expect(res.status).toBe(401);
    });

    it("returns 404 for a task of another user and keeps it", async () => {
      const res = await deleteTask(taskId, OTHER_USER_ID);

      expect(res.status).toBe(404);
      expect(await getTaskTitles(nodeId)).toEqual(["Buy milk"]);
    });

    it("returns 404 for a task that does not exist", async () => {
      const res = await deleteTask(MISSING_ID);

      expect(res.status).toBe(404);
    });

    it("returns 404 when deleting the same task twice", async () => {
      await deleteTask(taskId);

      const res = await deleteTask(taskId);

      expect(res.status).toBe(404);
    });
  });
});
