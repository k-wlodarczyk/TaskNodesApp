import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app";
import { authHeader } from "./auth";
import { createWorkspace } from "./helpers";

const USER_ID = "11111111-1111-4111-8111-111111111111";

async function createNode(workspaceId: string, name: string, parentId?: string) {
  const res = await request(app)
    .post(`/workspaces/${workspaceId}/nodes`)
    .set(await authHeader(USER_ID))
    .send({ name, parentId });
  return res.body.data.node._id as string;
}

async function createTask(nodeId: string, title: string) {
  const res = await request(app)
    .post("/tasks")
    .set(await authHeader(USER_ID))
    .send({ nodeId, title });
  return res.body.data.task._id as string;
}

async function move(body: object) {
  return request(app)
    .patch("/tasks/reorder")
    .set(await authHeader(USER_ID))
    .send(body);
}

type ListedTask = { _id: string; title: string; status: string; order: number };

async function listTasks(nodeId: string): Promise<ListedTask[]> {
  const res = await request(app)
    .get(`/tasks?nodeId=${nodeId}`)
    .set(await authHeader(USER_ID));
  return res.body.data.tasks;
}

describe("PATCH /tasks/reorder", () => {
  it("moves a task to the top of its column", async () => {
    const workspaceId = await createWorkspace("Work", USER_ID);
    const nodeId = await createNode(workspaceId, "Project");
    const a = await createTask(nodeId, "A");
    await createTask(nodeId, "B");
    const c = await createTask(nodeId, "C");

    const res = await move({
      taskId: c,
      status: "to_do",
      prevId: null,
      nextId: a,
    });

    expect(res.status).toBe(200);
    expect((await listTasks(nodeId)).map((t) => t.title)).toEqual([
      "C",
      "A",
      "B",
    ]);
  });

  it("moves a task between two others", async () => {
    const workspaceId = await createWorkspace("Work", USER_ID);
    const nodeId = await createNode(workspaceId, "Project");
    const a = await createTask(nodeId, "A");
    const b = await createTask(nodeId, "B");
    const c = await createTask(nodeId, "C");

    const res = await move({ taskId: a, status: "to_do", prevId: b, nextId: c });

    expect(res.status).toBe(200);
    expect((await listTasks(nodeId)).map((t) => t.title)).toEqual([
      "B",
      "A",
      "C",
    ]);
  });

  it("ranks a child's task above the parent's on the parent view", async () => {
    const workspaceId = await createWorkspace("Work", USER_ID);
    const parent = await createNode(workspaceId, "Parent");
    const child = await createNode(workspaceId, "Child", parent);
    const p1 = await createTask(parent, "P1");
    const c1 = await createTask(child, "C1");

    expect((await listTasks(parent)).map((t) => t.title)).toEqual(["P1", "C1"]);

    await move({ taskId: c1, status: "to_do", prevId: null, nextId: p1 });

    expect((await listTasks(parent)).map((t) => t.title)).toEqual(["C1", "P1"]);
  });

  it("changes status when moved to another column", async () => {
    const workspaceId = await createWorkspace("Work", USER_ID);
    const nodeId = await createNode(workspaceId, "Project");
    const a = await createTask(nodeId, "A");

    await move({ taskId: a, status: "in_progress", prevId: null, nextId: null });

    const moved = (await listTasks(nodeId)).find((t) => t._id === a);
    expect(moved?.status).toBe("in_progress");
  });

  it("rejects a neighbour from a different column", async () => {
    const workspaceId = await createWorkspace("Work", USER_ID);
    const nodeId = await createNode(workspaceId, "Project");
    const a = await createTask(nodeId, "A");
    const d = await createTask(nodeId, "D");
    await move({ taskId: d, status: "done", prevId: null, nextId: null });

    const res = await move({
      taskId: a,
      status: "to_do",
      prevId: null,
      nextId: d,
    });

    expect(res.status).toBe(400);
  });
});
