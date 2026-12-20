import type { CreateNodeInput, TaskNode } from "./types/node";
import type { CreateTaskInput, Task, UpdateTaskInput } from "./types/task";
import { supabase } from "./supabase";

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error("VITE_API_URL is not defined. Check frontend/.env");
}

type ApiSuccess<T> = {
  status: "success";
  data: T;
};

type ApiFailure = {
  status: "fail" | "error";
  message: string;
};

export class ApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

function isApiFailure(body: unknown): body is ApiFailure {
  return (
    typeof body === "object" &&
    body !== null &&
    "message" in body &&
    typeof body.message === "string"
  );
}

function isApiSuccess<T>(body: unknown): body is ApiSuccess<T> {
  return (
    typeof body === "object" &&
    body !== null &&
    "status" in body &&
    body.status === "success" &&
    "data" in body
  );
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers = new Headers(init.headers);
  if (session) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });

  const body: unknown = await res.json().catch(() => null);

  if (res.status === 401) {
    await supabase.auth.signOut({ scope: "local" });
  }

  if (!res.ok) {
    const message = isApiFailure(body)
      ? body.message
      : `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  if (!isApiSuccess<T>(body)) {
    throw new ApiError("Invalid response from server", res.status);
  }

  return body.data;
}

export async function getNodes(): Promise<TaskNode[]> {
  const data = await request<{ nodes: TaskNode[] }>("/nodes");
  return data.nodes;
}

export async function createNode(input: CreateNodeInput): Promise<TaskNode> {
  const data = await request<{ node: TaskNode }>("/nodes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return data.node;
}

export async function renameNode(
  nodeId: string,
  name: string,
): Promise<TaskNode> {
  const data = await request<{ node: TaskNode }>(`/nodes/${nodeId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

  return data.node;
}

export async function getTasks(nodeId: string): Promise<Task[]> {
  const params = new URLSearchParams({ nodeId });
  const data = await request<{ tasks: Task[] }>(`/tasks?${params}`);
  return data.tasks;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const data = await request<{ task: Task }>("/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return data.task;
}

export async function updateTask(
  taskId: string,
  input: UpdateTaskInput,
): Promise<Task> {
  const data = await request<{ task: Task }>(`/tasks/${taskId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return data.task;
}

export async function deleteTask(taskId: string): Promise<void> {
  await request<void>(`/tasks/${taskId}`, { method: "DELETE" });
}
