import { Types } from "mongoose";
import { Node } from "../models/nodeModel";

const MAX_LEVELS = 3;
const MAX_DEPTH = MAX_LEVELS - 1;

interface CreateNodeInput {
  name: string;
  ownerId: string;
  parentId?: string | null;
}

async function getNextOrder(ownerId: string, parentId: Types.ObjectId | null) {
  const lastSibling = await Node.findOne({ ownerId, parentId })
    .sort({ order: -1 })
    .select("order");

  return lastSibling ? lastSibling.order + 1 : 0;
}

export async function createNode({
  name,
  ownerId,
  parentId = null,
}: CreateNodeInput) {
  if (!parentId) {
    return Node.create({
      name,
      ownerId,
      parentId: null,
      ancestors: [],
      depth: 0,
      order: await getNextOrder(ownerId, null),
    });
  }

  const parent = await Node.findOne({ _id: parentId, ownerId });

  if (!parent) {
    throw new Error("Parent node not found");
  }

  if (parent.depth >= MAX_DEPTH) {
    throw new Error(`Maximum nesting depth is ${MAX_LEVELS} levels`);
  }

  return Node.create({
    name,
    ownerId,
    parentId: parent._id,
    ancestors: [...parent.ancestors, parent._id],
    depth: parent.depth + 1,
    order: await getNextOrder(ownerId, parent._id),
  });
}

export async function getNodesByOwner(ownerId: string) {
  return Node.find({ ownerId }).sort({ depth: 1, order: 1 });
}
