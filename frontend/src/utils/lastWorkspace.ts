import type { Workspace } from "../types/workspace";

const STORAGE_KEY = "tasknodes:lastWorkspaceId";

export function saveLastWorkspaceId(workspaceId: string) {
  localStorage.setItem(STORAGE_KEY, workspaceId);
}

export function pickInitialWorkspace(
  workspaces: Workspace[],
): Workspace | undefined {
  const lastId = localStorage.getItem(STORAGE_KEY);
  return workspaces.find((w) => w._id === lastId) ?? workspaces[0];
}
