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
