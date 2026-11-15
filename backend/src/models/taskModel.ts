import mongoose, { Schema } from "mongoose";

export const TASK_STATUSES = [
  "to_do",
  "in_progress",
  "done",
  "cancelled",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 200,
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
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Each task must have a creator"],
    },
    assigneeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    nodeId: {
      type: Schema.Types.ObjectId,
      ref: "Node",
      required: [true, "Each task must belong to a node"],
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
