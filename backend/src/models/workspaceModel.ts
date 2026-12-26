import mongoose from "mongoose";
import { WORKSPACE_ROLES } from "../domain/workspaceRole";

const memberSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    role: { type: String, enum: WORKSPACE_ROLES, required: true },
  },
  { _id: false },
);

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    members: {
      type: [memberSchema],
      validate: {
        validator: (members: unknown[]) => members.length > 0,
        message: "A workspace must have at least one member",
      },
    },
  },
  { timestamps: true },
);

workspaceSchema.index({ "members.userId": 1 });

export const Workspace = mongoose.model("Workspace", workspaceSchema);
