import { Types } from "mongoose";
import { Node } from "../models/nodeModel";
import { AppError } from "../utils/AppError";
import { withDuplicateMessage } from "../utils/mongoErrors";
import { requireWorkspaceRole } from "./workspaceService";

const MAX_LEVELS = 3;
const MAX_DEPTH = MAX_LEVELS - 1;

interface CreateNodeInput {
  name: string;
  workspaceId: string;
  userId: string;
  parentId?: string | null;
}

interface GetNodesInput {
  workspaceId: string;
  userId: string;
}

interface RenameNodeInput {
  nodeId: string;
  userId: string;
  name: string;
}

interface ReorderNodesInput {
  workspaceId: string;
  userId: string;
  parentId: string | null;
  reorderedIds: string[];
}

async function getNextOrder(
  workspaceId: string,
  parentId: Types.ObjectId | null,
) {
  const lastSibling = await Node.findOne({ workspaceId, parentId })
    .sort({ order: -1 })
    .select("order");

  return lastSibling ? lastSibling.order + 1 : 0;
}

async function findParent(parentId: string, workspaceId: string) {
  const parent = await Node.findOne({ _id: parentId, workspaceId });

  if (!parent) {
    throw new AppError("Parent node not found", 404);
  }

  if (parent.depth >= MAX_DEPTH) {
    throw new AppError(`Maximum nesting is ${MAX_LEVELS} levels`, 400);
  }

  return parent;
}

export async function createNode({
  name,
  workspaceId,
  userId,
  parentId = null,
}: CreateNodeInput) {
  await requireWorkspaceRole({ workspaceId, userId });

  const parent = parentId ? await findParent(parentId, workspaceId) : null;

  return withDuplicateMessage(
    Node.create({
      name,
      workspaceId,
      parentId: parent?._id ?? null,
      ancestors: parent ? [...parent.ancestors, parent._id] : [],
      depth: parent ? parent.depth + 1 : 0,
      order: await getNextOrder(workspaceId, parent?._id ?? null),
    }),
    `Node ${name} already exists at this level`,
  );
}

export async function getNodesOfWorkspace({
  workspaceId,
  userId,
}: GetNodesInput) {
  await requireWorkspaceRole({ workspaceId, userId });

  return Node.find({ workspaceId }).sort({ depth: 1, order: 1 });
}

export async function renameNode({ nodeId, userId, name }: RenameNodeInput) {
  const node = await Node.findById(nodeId);

  if (!node) {
    throw new AppError("Node not found", 404);
  }

  await requireWorkspaceRole({
    workspaceId: node.workspaceId,
    userId,
    notFoundMessage: "Node not found",
  });

  node.name = name;

  return withDuplicateMessage(
    node.save(),
    `Node ${name} already exists at this level`,
  );
}

export async function reorderNodes({
  workspaceId,
  userId,
  parentId,
  reorderedIds,
}: ReorderNodesInput) {
  await requireWorkspaceRole({ workspaceId, userId });

  const siblings = await Node.find({ workspaceId, parentId }).select("_id");
  const siblingIds = new Set(siblings.map((n) => n._id.toString()));

  const duplicateIds = reorderedIds.filter(
    (id, index) => reorderedIds.indexOf(id) !== index,
  );
  if (duplicateIds.length > 0) {
    throw new AppError(
      `Duplicate ids: ${[...new Set(duplicateIds)].join(", ")}`,
      400,
    );
  }

  const unknownIds = reorderedIds.filter((id) => !siblingIds.has(id));
  if (unknownIds.length > 0) {
    throw new AppError(
      `Nodes not found among siblings: ${unknownIds.join(", ")}`,
      400,
    );
  }

  const missingIds = [...siblingIds].filter((id) => !reorderedIds.includes(id));
  if (missingIds.length > 0) {
    throw new AppError(`Missing sibling ids: ${missingIds.join(", ")}`, 400);
  }

  await Node.bulkWrite(
    reorderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(id) },
        update: { $set: { order: index } },
      },
    })),
  );

  return await Node.find({ workspaceId, parentId }).sort({ order: 1 });
}
