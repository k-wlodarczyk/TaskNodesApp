import type { Request, Response } from "express";
import {
  createWorkspace,
  getWorkspacesForUser,
  renameWorkspace,
} from "../services/workspaceService";
import { AppError } from "../utils/AppError";
import { getUserId } from "../utils/getUserId";

function readName(body: unknown): string {
  const name = (body as { name?: unknown } | undefined)?.name;

  if (typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }

  return name.trim();
}

export async function getWorkspacesHandler(req: Request, res: Response) {
  const userId = getUserId(req);

  const workspaces = await getWorkspacesForUser(userId);
  res.status(200).json({ status: "success", data: { workspaces } });
}

export async function createWorkspaceHandler(req: Request, res: Response) {
  const userId = getUserId(req);
  const name = readName(req.body);

  const workspace = await createWorkspace({ name, userId });
  res.status(201).json({ status: "success", data: { workspace } });
}

export async function renameWorkspaceHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const userId = getUserId(req);
  const name = readName(req.body);

  const workspace = await renameWorkspace({
    workspaceId: req.params.id,
    userId,
    name,
  });
  res.status(200).json({ status: "success", data: { workspace } });
}
