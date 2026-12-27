export const TASK_STATUSES = [
  "to_do",
  "in_progress",
  "done",
  "cancelled",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  to_do: "To do",
  in_progress: "In progress",
  done: "Done",
  cancelled: "Cancelled",
};

export type Task = {
  _id: string;
  shortId: string;
  title: string;
  description: string;
  status: TaskStatus;
  deadline: string | null;
  createdBy: string;
  assigneeId: string | null;
  nodeId: string;
  workspaceId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateTaskInput = {
  nodeId: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  deadline?: string;
};

export type UpdateTaskInput = {
  nodeId?: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  deadline?: string | null;
};
