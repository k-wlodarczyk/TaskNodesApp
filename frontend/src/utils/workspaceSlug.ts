import type { TaskNode } from "../types/node";
import type { Task } from "../types/task";
import type { Workspace } from "../types/workspace";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replaceAll("ł", "l")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

function withShortId(name: string, shortId: string): string {
  const slug = slugify(name);
  return slug ? `${slug}-${shortId}` : shortId;
}

function shortIdFromSlug(slug: string): string {
  return slug.slice(slug.lastIndexOf("-") + 1);
}

export function getWorkspaceSlug({ name, shortId }: Workspace): string {
  return withShortId(name, shortId);
}

export function getWorkspacePath(workspace: Workspace): string {
  return `/w/${getWorkspaceSlug(workspace)}`;
}

export function findWorkspaceBySlug(
  workspaces: Workspace[],
  slug: string,
): Workspace | undefined {
  const shortId = shortIdFromSlug(slug);
  return workspaces.find((w) => w.shortId === shortId);
}

export function getNodeSlug({ name, shortId }: TaskNode): string {
  return withShortId(name, shortId);
}

export function findNodeBySlug(
  nodes: TaskNode[],
  slug: string,
): TaskNode | undefined {
  const shortId = shortIdFromSlug(slug);
  return nodes.find((n) => n.shortId === shortId);
}

export function getTaskSlug({ title, shortId }: Task): string {
  return withShortId(title, shortId);
}

export function findTaskBySlug(tasks: Task[], slug: string): Task | undefined {
  const shortId = shortIdFromSlug(slug);
  return tasks.find((t) => t.shortId === shortId);
}
