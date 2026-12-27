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

interface MoveTaskInput {
  userId: string;
  taskId: string;
  status: TaskStatus;
  prevId?: string | null;
  nextId?: string | null;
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

async function getNextOrder(rootId: Types.ObjectId, status: TaskStatus) {
  const lastTask = await Task.findOne({ rootId, status })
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

  const rootId = node.ancestors[0] ?? node._id;

  return withDuplicateMessage(
    Task.create({
      title,
      ...(status !== undefined && { status }),
      ...(description !== undefined && { description }),
      ...(deadline !== undefined && { deadline }),
      workspaceId: node.workspaceId,
      nodeId: node._id,
      rootId,
      createdBy: userId,
      assigneeId: resolveAssignee(assigneeId, userId),
      order: await getNextOrder(rootId, status ?? "to_do"),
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

  return Task.find({ nodeId: { $in: nodeIds } }).sort({ order: 1, _id: 1 });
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

  const movedNode = nodeId !== undefined && nodeId !== task.nodeId.toString();
  const movedStatus = status !== undefined && status !== task.status;
  const newStatus = status ?? task.status;

  if (movedNode) {
    const node = await Node.findOne({
      _id: nodeId,
      workspaceId: task.workspaceId,
    });

    if (!node) {
      throw new AppError("Node not found", 404);
    }

    task.nodeId = node._id;
    task.rootId = node.ancestors[0] ?? node._id;
  }

  if (movedNode || movedStatus) {
    task.order = await getNextOrder(task.rootId, newStatus);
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

export async function moveTask({
  userId,
  taskId,
  status,
  prevId,
  nextId,
}: MoveTaskInput) {
  const task = await findAccessibleTask(taskId, userId);

  // `order` is a fractional rank within (rootId, status): one board column of a
  // whole node tree. A moved task is placed between its new neighbours.
  async function neighbourOrder(id: string | null | undefined) {
    if (!id) return null;

    const neighbour = await Task.findOne({
      _id: id,
      rootId: task.rootId,
      status,
    }).select("order");

    if (!neighbour) {
      throw new AppError("Neighbour task not found in this column", 400);
    }

    return neighbour.order;
  }

  const prevOrder = await neighbourOrder(prevId);
  const nextOrder = await neighbourOrder(nextId);

  let newOrder: number;
  if (prevOrder !== null && nextOrder !== null) {
    newOrder = (prevOrder + nextOrder) / 2;
  } else if (prevOrder !== null) {
    newOrder = prevOrder + 1;
  } else if (nextOrder !== null) {
    newOrder = nextOrder - 1;
  } else {
    newOrder = await getNextOrder(task.rootId, status);
  }

  task.status = status;
  task.order = newOrder;

  return task.save();
}
