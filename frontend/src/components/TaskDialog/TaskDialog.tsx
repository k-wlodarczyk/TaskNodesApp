import { useState } from "react";
import {
  Button,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { X } from "lucide-react";
import TaskForm, { type TaskFormMode } from "../TaskForm/TaskForm";
import type { Task } from "../../types/task";
import type { TaskNode } from "../../types/node";
import styles from "./TaskDialog.module.scss";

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
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={mode === "view"}
      className={styles.overlay}
    >
      <Modal className={styles.modal}>
        <Dialog className={styles.dialog}>
          {({ close }) => (
            <>
              <header className={styles.header}>
                <div>
                  <Heading slot="title" className={styles.title}>
                    {TITLES[mode]}
                  </Heading>
                  {mode !== "edit" && (
                    <p className={styles.subtitle}>
                      Node: <strong>{node.name}</strong>
                    </p>
                  )}
                </div>
                <Button
                  className={styles.closeBtn}
                  aria-label="Close"
                  onPress={close}
                >
                  <X size={18} aria-hidden />
                </Button>
              </header>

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
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
