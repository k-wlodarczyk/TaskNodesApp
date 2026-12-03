import {
  Button,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { X } from "lucide-react";
import TaskForm from "../TaskForm/TaskForm";
import type { Task } from "../../types/task";
import type { TaskNode } from "../../types/node";
import styles from "./TaskDialog.module.scss";

type TaskDialogProps = {
  node: TaskNode;
  task?: Task;
  onCreated?: (task: Task) => void;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
};

export default function TaskDialog({
  node,
  task,
  onCreated,
  isOpen,
  onOpenChange,
}: TaskDialogProps) {
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={task !== undefined}
      className={styles.overlay}
    >
      <Modal className={styles.modal}>
        <Dialog className={styles.dialog}>
          {({ close }) => (
            <>
              <header className={styles.header}>
                <div>
                  <Heading slot="title" className={styles.title}>
                    {task ? "Task details" : "Create task"}
                  </Heading>
                  <p className={styles.subtitle}>
                    Node: <strong>{node.name}</strong>
                  </p>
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
                node={node}
                task={task}
                onCreated={onCreated}
                onCancel={close}
              />
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
