import type { Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { createTask, getTasksOfNode } from "../services/taskService";

const ISO_DATETIME_WITH_TZ =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

export async function createTaskHandler(req: Request, res: Response) {
  const userId = req.header("x-user-id");

  if (!userId) {
    throw new AppError("Missing x-user-id header", 401);
  }

  const { title, nodeId, deadline, assigneeId, description, status } =
    req.body ?? {};

  if (typeof title !== "string" || !title.trim()) {
    throw new AppError("title is required", 400);
  }

  if (typeof nodeId !== "string") {
    throw new AppError("nodeId is required", 400);
  }

  if (
    deadline !== undefined &&
    deadline !== null &&
    (typeof deadline !== "string" || !ISO_DATETIME_WITH_TZ.test(deadline))
  ) {
    throw new AppError(
      "Deadline must be an ISO 8601 date-time with timezone, e.g. 2026-11-20T22:59:00Z",
      400,
    );
  }

  const task = await createTask({
    nodeId,
    title,
    userId,
    assigneeId,
    deadline,
    description,
    status,
  });

  res.status(201).json({
    status: "success",
    data: { task },
  });
}

export async function getTasksHandler(req: Request, res: Response) {
  const userId = req.header("x-user-id");

  if (!userId) {
    throw new AppError("Missing x-user-id header", 401);
  }

  const { nodeId } = req.query;
  if (typeof nodeId !== "string" || !nodeId) {
    throw new AppError("nodeId query parameter is required", 400);
  }

  const tasks = await getTasksOfNode({ userId, nodeId });

  res.status(200).json({
    status: "success",
    data: { tasks },
  });
}
