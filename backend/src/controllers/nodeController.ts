import type { Request, Response } from "express";
import {
  createNode,
  getNodesOfWorkspace,
  renameNode,
  reorderNodes,
} from "../services/nodeService";
import { AppError } from "../utils/AppError";
import { getUserId } from "../utils/getUserId";

type WorkspaceParams = { workspaceId: string };

export async function createNodeHandler(
  req: Request<WorkspaceParams>,
  res: Response,
) {
  const userId = getUserId(req);

  const { name, parentId } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }
  if (parentId !== undefined && parentId !== null && typeof parentId !== "string") {
    throw new AppError("parentId must be a string or null", 400);
  }

  const node = await createNode({
    name,
    workspaceId: req.params.workspaceId,
    userId,
    parentId,
  });
  res.status(201).json({
    status: "success",
    data: { node },
  });
}

export async function getNodesHandler(
  req: Request<WorkspaceParams>,
  res: Response,
) {
  const userId = getUserId(req);

  const nodes = await getNodesOfWorkspace({
    workspaceId: req.params.workspaceId,
    userId,
  });
  res.status(200).json({
    status: "success",
    data: { nodes },
  });
}

export async function renameNodeHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const userId = getUserId(req);

  const { name } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }

  const node = await renameNode({ nodeId: req.params.id, userId, name });
  res.status(200).json({
    status: "success",
    data: { node },
  });
}

export async function reorderNodesHandler(
  req: Request<WorkspaceParams>,
  res: Response,
) {
  const userId = getUserId(req);

  const { parentId = null, reorderedIds } = req.body ?? {};

  if (parentId !== null && typeof parentId !== "string") {
    throw new AppError("parentId must be a string or null", 400);
  }

  if (
    !Array.isArray(reorderedIds) ||
    !reorderedIds.every((id) => typeof id === "string")
  ) {
    throw new AppError("reorderedIds must be an array of strings", 400);
  }

  const nodes = await reorderNodes({
    workspaceId: req.params.workspaceId,
    userId,
    parentId,
    reorderedIds,
  });
  res.status(200).json({
    status: "success",
    data: { nodes },
  });
}
