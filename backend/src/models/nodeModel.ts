import mongoose, { Schema } from "mongoose";
import { generateShortId } from "../utils/generateShortId";

const nodeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    shortId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: generateShortId,
    },
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Node",
      default: null,
    },
    ancestors: [
      {
        type: Schema.Types.ObjectId,
        ref: "Node",
      },
    ],
    depth: {
      type: Number,
      required: [true, "Each node must have a depth"],
      min: [0, "Depth must be between 0 and 2"],
      max: [2, "Depth must be between 0 and 2"],
      validate: {
        validator: Number.isInteger,
        message: "Depth must be an integer",
      },
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

nodeSchema.index({ ancestors: 1 });
nodeSchema.index({ workspaceId: 1, parentId: 1, name: 1 }, { unique: true });

export const Node = mongoose.model("Node", nodeSchema);
