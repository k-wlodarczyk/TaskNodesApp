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

export function getWorkspaceSlug({ name, shortId }: Workspace): string {
  const slug = slugify(name);
  return slug ? `${slug}-${shortId}` : shortId;
}

export function getWorkspacePath(workspace: Workspace): string {
  return `/w/${getWorkspaceSlug(workspace)}`;
}

export function findWorkspaceBySlug(
  workspaces: Workspace[],
  slug: string,
): Workspace | undefined {
  const shortId = slug.slice(slug.lastIndexOf("-") + 1);
  return workspaces.find((w) => w.shortId === shortId);
}
