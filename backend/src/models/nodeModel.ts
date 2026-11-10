import mongoose, { Schema } from "mongoose";

const nodeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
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
      min: [1, "Depth must be between 1 and 3"],
      max: [3, "Depth must be between 1 and 3"],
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

export const Node = mongoose.model("Node", nodeSchema);
