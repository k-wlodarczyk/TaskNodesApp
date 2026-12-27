import type { APIRequestContext } from "@playwright/test";
import { API_URL } from "../env";
import { signToken, TEST_USER } from "./auth";

type CreatedWorkspace = { _id: string; shortId: string; name: string };
type CreatedNode = { _id: string; name: string };
type CreatedTask = { _id: string; title: string; nodeId: string };

async function post<T>(
  request: APIRequestContext,
  path: string,
  data: object,
  user = TEST_USER,
): Promise<T> {
  const res = await request.post(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${await signToken({ user })}` },
    data,
  });

  if (!res.ok()) {
    throw new Error(`POST ${path} failed: ${res.status()} ${await res.text()}`);
  }

  const body = await res.json();
  return body.data;
}

export async function createWorkspace(
  request: APIRequestContext,
  name: string,
  user = TEST_USER,
) {
  const { workspace } = await post<{ workspace: CreatedWorkspace }>(
    request,
    "/workspaces",
    { name },
    user,
  );
  return workspace;
}

// Works for single-word names, which is all the tests need.
export function workspacePath({ name, shortId }: CreatedWorkspace) {
  return `/w/${name.toLowerCase()}-${shortId}`;
}

export async function createNode(
  request: APIRequestContext,
  workspaceId: string,
  name: string,
  parentId?: string,
) {
  const { node } = await post<{ node: CreatedNode }>(
    request,
    `/workspaces/${workspaceId}/nodes`,
    { name, parentId },
  );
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
