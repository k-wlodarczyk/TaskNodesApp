import { Types } from "mongoose";
import { Node } from "../models/nodeModel";
import { AppError } from "../utils/AppError";
import { withDuplicateMessage } from "../utils/mongoErrors";

const MAX_LEVELS = 3;
const MAX_DEPTH = MAX_LEVELS - 1;

interface CreateNodeInput {
  name: string;
  ownerId: string;
  parentId?: string | null;
}

interface RenameNodeInput {
  nodeId: string;
  ownerId: string;
  name: string;
}

interface ReorderNodesInput {
  ownerId: string;
  parentId: string | null;
  reorderedIds: string[];
}

async function getNextOrder(ownerId: string, parentId: Types.ObjectId | null) {
  const lastSibling = await Node.findOne({ ownerId, parentId })
    .sort({ order: -1 })
    .select("order");

  return lastSibling ? lastSibling.order + 1 : 0;
}

async function findParent(parentId: string, ownerId: string) {
  const parent = await Node.findOne({ _id: parentId, ownerId });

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
  ownerId,
  parentId = null,
}: CreateNodeInput) {
  const parent = parentId ? await findParent(parentId, ownerId) : null;

  return withDuplicateMessage(
    Node.create({
      name,
      ownerId,
      parentId: parent?._id ?? null,
      ancestors: parent ? [...parent.ancestors, parent._id] : [],
      depth: parent ? parent.depth + 1 : 0,
      order: await getNextOrder(ownerId, parent?._id ?? null),
    }),
    `Node ${name} already exists at this level`,
  );
}

export async function getNodesByOwner(ownerId: string) {
  return Node.find({ ownerId }).sort({ depth: 1, order: 1 });
}

export async function renameNode({ nodeId, ownerId, name }: RenameNodeInput) {
  const node = await withDuplicateMessage(
    Node.findOneAndUpdate(
      { _id: nodeId, ownerId },
      { name },
      { returnDocument: "after", runValidators: true },
    ).exec(),
    `Node ${name} already exists at this level`,
  );

  if (!node) {
    throw new AppError("Node not found", 404);
  }

  return node;
}

export async function reorderNodes({
  ownerId,
  parentId,
  reorderedIds,
}: ReorderNodesInput) {
  const siblings = await Node.find({ ownerId, parentId }).select("_id");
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

  return await Node.find({ ownerId, parentId }).sort({ order: 1 });
}
