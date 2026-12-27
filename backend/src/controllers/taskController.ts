import type { Request, Response } from "express";
import { AppError } from "../utils/AppError";
import {
  createTask,
  getTasksOfNode,
  updateTask,
  deleteTask,
  moveTask,
} from "../services/taskService";
import { isTaskStatus, TASK_STATUSES } from "../domain/taskStatus";
import { getUserId } from "../utils/getUserId";

const ISO_DATETIME_WITH_TZ =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

function assertValidDeadline(deadline: unknown) {
  if (
    deadline !== undefined &&
    deadline !== null &&
    (typeof deadline !== "string" || !ISO_DATETIME_WITH_TZ.test(deadline))
  ) {
    throw new AppError(
      "Deadline must be an ISO date-time with timezone, e.g. 2026-11-20T23:59:00Z",
      400,
    );
  }
}

export async function createTaskHandler(req: Request, res: Response) {
  const userId = getUserId(req);

  const { title, nodeId, deadline, assigneeId, description, status } =
    req.body ?? {};

  if (typeof title !== "string" || !title.trim()) {
    throw new AppError("title is required", 400);
  }

  if (typeof nodeId !== "string") {
    throw new AppError("nodeId is required", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("description must be a string", 400);
  }

  if (status !== undefined && !isTaskStatus(status)) {
    throw new AppError(
      `Invalid status: ${status}. Status must be one of: ${TASK_STATUSES.join(", ")}`,
      400,
    );
  }

  if (
    assigneeId !== undefined &&
    assigneeId !== null &&
    typeof assigneeId !== "string"
  ) {
    throw new AppError("assigneeId must be a string or null", 400);
  }

  assertValidDeadline(deadline);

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
  const userId = getUserId(req);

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

export async function updateTaskHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const userId = getUserId(req);

  const { title, description, status, deadline, nodeId } = req.body ?? {};

  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    throw new AppError("title must be a non-empty string", 400);
  }

  if (description !== undefined && typeof description !== "string") {
    throw new AppError("description must be a string", 400);
  }

  if (status !== undefined && !isTaskStatus(status)) {
    throw new AppError(
      `Invalid status: ${status}. Status must be one of: ${TASK_STATUSES.join(", ")}`,
      400,
    );
  }

  if (nodeId !== undefined && typeof nodeId !== "string") {
    throw new AppError("nodeId must be a string", 400);
  }

  assertValidDeadline(deadline);

  const hasChanges = [title, description, status, deadline, nodeId].some(
    (value) => value !== undefined,
  );

  if (!hasChanges) {
    throw new AppError("No fields to update", 400);
  }

  const task = await updateTask({
    taskId: req.params.id,
    userId,
    title,
    description,
    status,
    deadline,
    nodeId,
  });

  res.status(200).json({
    status: "success",
    data: { task },
  });
}

export async function deleteTaskHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const userId = getUserId(req);

  await deleteTask({ taskId: req.params.id, userId });

  res.status(204).end();
}

export async function reorderTasksHandler(req: Request, res: Response) {
  const userId = getUserId(req);

  const { taskId, status, prevId, nextId } = req.body ?? {};

  if (typeof taskId !== "string") {
    throw new AppError("taskId is required", 400);
  }

  if (!isTaskStatus(status)) {
    throw new AppError(
      `Invalid status: ${status}. Status must be one of: ${TASK_STATUSES.join(", ")}`,
      400,
    );
  }

  if (prevId !== undefined && prevId !== null && typeof prevId !== "string") {
    throw new AppError("prevId must be a string or null", 400);
  }

  if (nextId !== undefined && nextId !== null && typeof nextId !== "string") {
    throw new AppError("nextId must be a string or null", 400);
  }

  const task = await moveTask({ userId, taskId, status, prevId, nextId });

  res.status(200).json({ status: "success", data: { task } });
}
