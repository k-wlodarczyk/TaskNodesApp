import { Types } from "mongoose";
import { Node } from "../models/nodeModel";
import { Task } from "../models/taskModel";
import { AppError } from "../utils/AppError";
import { withDuplicateMessage } from "../utils/mongoErrors";
import { TaskStatus } from "../domain/taskStatus";
import { requireWorkspaceRole } from "./workspaceService";

interface CreateTaskInput {
  userId: string;
  nodeId: string;
  title: string;
  status?: TaskStatus;
  description?: string;
  deadline?: string | null;
  assigneeId?: string | null;
}

interface GetTasksOfNodeInput {
  userId: string;
  nodeId: string;
}

interface UpdateTaskInput {
  taskId: string;
  userId: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  deadline?: string | null;
  nodeId?: string;
}

interface DeleteTaskInput {
  taskId: string;
  userId: string;
}

function resolveAssignee(
  assigneeId: string | null | undefined,
  userId: string,
) {
  if (assigneeId === undefined) return userId;
  if (assigneeId === null) return null;

  if (assigneeId !== userId) {
    throw new AppError("Assignee must have access to the node", 400);
  }

  return assigneeId;
}

async function getNextOrder(nodeId: Types.ObjectId) {
  const lastTask = await Task.findOne({ nodeId })
    .sort({ order: -1 })
    .select("order");

  return lastTask ? lastTask.order + 1 : 0;
}

async function findAccessibleNode(nodeId: string, userId: string) {
  const node = await Node.findById(nodeId);

  if (!node) {
    throw new AppError("Node not found", 404);
  }

  await requireWorkspaceRole({
    workspaceId: node.workspaceId,
    userId,
    notFoundMessage: "Node not found",
  });

  return node;
}

async function findAccessibleTask(taskId: string, userId: string) {
  const task = await Task.findById(taskId);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  await requireWorkspaceRole({
    workspaceId: task.workspaceId,
    userId,
    notFoundMessage: "Task not found",
  });

  return task;
}

export async function createTask({
  userId,
  nodeId,
  title,
  status,
  description,
  deadline,
  assigneeId,
}: CreateTaskInput) {
  const node = await findAccessibleNode(nodeId, userId);

  if (!node) {
    throw new AppError("Node not found", 404);
  }

  return withDuplicateMessage(
    Task.create({
      title,
      ...(status !== undefined && { status }),
      ...(description !== undefined && { description }),
      ...(deadline !== undefined && { deadline }),
      workspaceId: node.workspaceId,
      nodeId: node._id,
      createdBy: userId,
      assigneeId: resolveAssignee(assigneeId, userId),
      order: await getNextOrder(node._id),
    }),
    `Task: '${title}' already exists in this node.`,
  );
}

export async function getTasksOfNode({ userId, nodeId }: GetTasksOfNodeInput) {
  const node = await findAccessibleNode(nodeId, userId);

  const descendants = await Node.find({
    ancestors: node._id,
    workspaceId: node.workspaceId,
  }).select("_id");

  const nodeIds = [node._id, ...descendants.map((d) => d._id)];

  return Task.find({ nodeId: { $in: nodeIds } }).sort({ nodeId: 1, order: 1 });
}

export async function updateTask({
  taskId,
  userId,
  title,
  description,
  status,
  deadline,
  nodeId,
}: UpdateTaskInput) {
  const task = await findAccessibleTask(taskId, userId);

  if (nodeId !== undefined && nodeId !== task.nodeId.toString()) {
    const node = await Node.findOne({
      _id: nodeId,
      workspaceId: task.workspaceId,
    });

    if (!node) {
      throw new AppError("Node not found", 404);
    }

    task.nodeId = node._id;
    task.order = await getNextOrder(node._id);
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (deadline !== undefined) {
    task.deadline = deadline === null ? null : new Date(deadline);
  }

  return withDuplicateMessage(
    task.save(),
    `Task: '${task.title}' already exists in this node.`,
  );
}

export async function deleteTask({ taskId, userId }: DeleteTaskInput) {
  const task = await findAccessibleTask(taskId, userId);
  await task.deleteOne();
}
