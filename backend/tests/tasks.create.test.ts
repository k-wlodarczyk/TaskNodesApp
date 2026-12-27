import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app";
import { authHeader } from "./auth";
import { createWorkspace } from "./helpers";

const USER_ID = "11111111-1111-4111-8111-111111111111";

async function createNode(workspaceId: string, name: string) {
  const res = await request(app)
    .post(`/workspaces/${workspaceId}/nodes`)
    .set(await authHeader(USER_ID))
    .send({ name });

  return res.body.data.node._id as string;
}

async function createTask(body: object) {
  const workspaceId = await createWorkspace("Work", USER_ID);
  const nodeId = await createNode(workspaceId, "Project");

  return request(app)
    .post("/tasks")
    .set(await authHeader(USER_ID))
    .send({ nodeId, ...body });
}

describe("POST /tasks validation", () => {
  it("creates a task with a valid body", async () => {
    const res = await createTask({ title: "Buy milk" });

    expect(res.status).toBe(201);
    expect(res.body.data.task.title).toBe("Buy milk");
    expect(res.body.data.task.shortId).toMatch(/^[a-z0-9]{8}$/);
  });

  it("rejects a non-string description", async () => {
    const res = await createTask({ title: "Buy milk", description: { $ne: "" } });

    expect(res.status).toBe(400);
  });

  it("rejects an invalid status", async () => {
    const res = await createTask({ title: "Buy milk", status: "later" });

    expect(res.status).toBe(400);
  });

  it("rejects a non-string assigneeId", async () => {
    const res = await createTask({ title: "Buy milk", assigneeId: { $ne: null } });

    expect(res.status).toBe(400);
  });
});
