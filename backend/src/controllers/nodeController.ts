import type { Request, Response } from "express";
import {
  createNode,
  getNodesByOwner,
  renameNode,
  reorderNodes,
} from "../services/nodeService";
import { AppError } from "../utils/AppError";
import { getUserId } from "../utils/getUserId";

export async function createNodeHandler(req: Request, res: Response) {
  const ownerId = getUserId(req);

  const { name, parentId } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }

  const node = await createNode({ name, ownerId, parentId });
  res.status(201).json({
    status: "success",
    data: { node },
  });
}

export async function getNodesHandler(req: Request, res: Response) {
  const ownerId = getUserId(req);

  const nodes = await getNodesByOwner(ownerId);
  res.status(200).json({
    status: "success",
    data: { nodes },
  });
}

export async function renameNodeHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const ownerId = getUserId(req);

  const { name } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }

  const node = await renameNode({ nodeId: req.params.id, ownerId, name });
  res.status(200).json({
    status: "success",
    data: { node },
  });
}

export async function reorderNodesHandler(req: Request, res: Response) {
  const ownerId = getUserId(req);

  const { parentId = null, reorderedIds } = req.body ?? {};

  if (
    !Array.isArray(reorderedIds) ||
    !reorderedIds.every((id) => typeof id === "string")
  ) {
    throw new AppError("reorderedIds must be an array of strings", 400);
  }

  const nodes = await reorderNodes({ ownerId, parentId, reorderedIds });
  res.status(200).json({
    status: "success",
    data: { nodes },
  });
}
