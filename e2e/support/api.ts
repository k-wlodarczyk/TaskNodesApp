import type { APIRequestContext } from "@playwright/test";
import { API_URL } from "../env";
import { signToken } from "./auth";

type CreatedNode = { _id: string; name: string };
type CreatedTask = { _id: string; title: string; nodeId: string };

async function post<T>(
  request: APIRequestContext,
  path: string,
  data: object,
): Promise<T> {
  const res = await request.post(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${await signToken()}` },
    data,
  });

  if (!res.ok()) {
    throw new Error(`POST ${path} failed: ${res.status()} ${await res.text()}`);
  }

  const body = await res.json();
  return body.data;
}

export async function createNode(
  request: APIRequestContext,
  name: string,
  parentId?: string,
) {
  const { node } = await post<{ node: CreatedNode }>(request, "/nodes", {
    name,
    parentId,
  });
  return node;
}

export async function createTask(
  request: APIRequestContext,
  nodeId: string,
  title: string,
) {
  const { task } = await post<{ task: CreatedTask }>(request, "/tasks", {
    nodeId,
    title,
  });
  return task;
}
