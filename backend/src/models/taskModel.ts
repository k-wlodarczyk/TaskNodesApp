import mongoose, { Schema } from "mongoose";
import { TASK_STATUSES } from "../domain/taskStatus";
import { generateShortId } from "../utils/generateShortId";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 200,
    },
    shortId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: generateShortId,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    status: {
      type: String,
      required: [true, "Task status is required"],
      enum: {
        values: TASK_STATUSES,
        message: `Invalid status: {VALUE}. Status must be one of: ${TASK_STATUSES.join(", ")}`,
      },
      default: "to_do",
    },
    deadline: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: String,
      required: [true, "Each task must have a creator"],
    },
    assigneeId: {
      type: String,
      default: null,
      index: true,
    },
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: [true, "Each task must belong to a workspace"],
    },
    nodeId: {
      type: Schema.Types.ObjectId,
      ref: "Node",
      required: [true, "Each task must belong to a node"],
    },
    rootId: {
      type: Schema.Types.ObjectId,
      ref: "Node",
      required: [true, "Each task must have a root node"],
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

taskSchema.index({ nodeId: 1, order: 1 });
taskSchema.index({ nodeId: 1, title: 1 }, { unique: true });

export const Task = mongoose.model("Task", taskSchema);
