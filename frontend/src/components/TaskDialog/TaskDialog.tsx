import { useState } from "react";
import FormDialog from "../FormDialog/FormDialog";
import TaskForm, { type TaskFormMode } from "../TaskForm/TaskForm";
import type { Task } from "../../types/task";
import type { TaskNode } from "../../types/node";

type TaskDialogProps = {
  node: TaskNode;
  task?: Task;
  nodeOptions?: TaskNode[];
  onCreated?: (task: Task) => void;
  onUpdated?: (task: Task) => void;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
};

const TITLES: Record<TaskFormMode, string> = {
  create: "Create task",
  view: "Task details",
  edit: "Edit task",
};

export default function TaskDialog({
  node,
  task,
  nodeOptions,
  onCreated,
  onUpdated,
  isOpen,
  onOpenChange,
}: TaskDialogProps) {
  const [mode, setMode] = useState<TaskFormMode>(task ? "view" : "create");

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
      {(close) => (
        <TaskForm
          key={mode}
          mode={mode}
          node={node}
          task={task}
          nodeOptions={nodeOptions}
          onCreated={onCreated}
          onUpdated={handleUpdated}
          onEdit={() => setMode("edit")}
          onCancel={mode === "edit" ? () => setMode("view") : close}
        />
      )}
    </FormDialog>
  );
}
