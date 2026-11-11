import { Types } from "mongoose";
import { Node } from "../models/nodeModel";
import { AppError } from "../utils/AppError";
import { isDuplicateKeyError } from "../utils/mongoErrors";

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

  try {
    return await Node.create({
      name,
      ownerId,
      parentId: parent?._id ?? null,
      ancestors: parent ? [...parent.ancestors, parent._id] : [],
      depth: parent ? parent.depth + 1 : 0,
      order: await getNextOrder(ownerId, parent?._id ?? null),
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError(`Node ${name} already exists at this level`, 409);
    }
    throw err;
  }
}

export async function getNodesByOwner(ownerId: string) {
  return Node.find({ ownerId }).sort({ depth: 1, order: 1 });
}
