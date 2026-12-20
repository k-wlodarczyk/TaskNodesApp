import { useState } from "react";
import FormDialog from "../FormDialog/FormDialog";
import TaskForm, { type TaskFormMode } from "../TaskForm/TaskForm";
import DeleteTaskConfirm from "../DeleteTaskConfirm/DeleteTaskConfirm";
import type { Task } from "../../types/task";
import type { TaskNode } from "../../types/node";

type TaskDialogMode = TaskFormMode | "confirm-delete";

type TaskDialogProps = {
  node: TaskNode;
  task?: Task;
  nodeOptions?: TaskNode[];
  onCreated?: (task: Task) => void;
  onUpdated?: (task: Task) => void;
  onDeleted?: (taskId: string) => void;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
};

const TITLES: Record<TaskDialogMode, string> = {
  create: "Create task",
  view: "Task details",
  edit: "Edit task",
  "confirm-delete": "Delete task",
};

export default function TaskDialog({
  node,
  task,
  nodeOptions,
  onCreated,
  onUpdated,
  onDeleted,
  isOpen,
  onOpenChange,
}: TaskDialogProps) {
  const [mode, setMode] = useState<TaskDialogMode>(task ? "view" : "create");

  function handleUpdated(updated: Task) {
    onUpdated?.(updated);
    setMode("view");
  }

  return (
    <FormDialog
      title={TITLES[mode]}
      subtitle={
        mode !== "edit" && (
          <>
            Node: <strong>{node.name}</strong>
          </>
        )
      }
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={mode === "view"}
    >
      {(close) =>
        mode === "confirm-delete" && task ? (
          <DeleteTaskConfirm
            task={task}
            onBack={() => setMode("view")}
            onCancelled={handleUpdated}
            onDeleted={(taskId) => onDeleted?.(taskId)}
          />
        ) : (
          <TaskForm
            key={mode}
            mode={mode === "confirm-delete" ? "view" : mode}
            node={node}
            task={task}
            nodeOptions={nodeOptions}
            onCreated={onCreated}
            onUpdated={handleUpdated}
            onEdit={() => setMode("edit")}
            onDelete={() => setMode("confirm-delete")}
            onCancel={mode === "edit" ? () => setMode("view") : close}
          />
        )
      }
    </FormDialog>
  );
}
