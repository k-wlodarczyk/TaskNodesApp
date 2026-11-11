import type { Request, Response } from "express";
import { createNode, getNodesByOwner } from "../services/nodeService";

export async function createNodeHandler(req: Request, res: Response) {
  const ownerId = req.header("x-user-id");

  if (!ownerId) {
    res.status(401).json({
      status: "fail",
      message: "Missing x-user-id header",
    });
    return;
  }

  const { name, parentId } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    res.status(400).json({
      status: "fail",
      message: "Name is required",
    });
    return;
  }

  const node = await createNode({ name, ownerId, parentId });
  res.status(201).json({
    status: "success",
    data: { node },
  });
}

export async function getNodesHandler(req: Request, res: Response) {
  const ownerId = req.header("x-user-id");
  if (!ownerId) {
    res.status(401).json({
      status: "fail",
      message: "Missing x-user-id header",
    });
    return;
  }

  const nodes = await getNodesByOwner(ownerId);
  res.status(200).json({
    status: "success",
    data: { nodes },
  });
}
