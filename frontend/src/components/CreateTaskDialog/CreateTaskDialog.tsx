import { Button, Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import { X } from "lucide-react";
import CreateTaskForm from "../CreateTaskForm/CreateTaskForm";
import type { Task } from "../../types/task";
import type { TaskNode } from "../../types/node";
import styles from "./CreateTaskDialog.module.scss";

type CreateTaskDialogProps = {
  node: TaskNode;
  onCreated: (task: Task) => void;
};

export default function CreateTaskDialog({
  node,
  onCreated,
}: CreateTaskDialogProps) {
  return (
    <ModalOverlay className={styles.overlay}>
      <Modal className={styles.modal}>
        <Dialog className={styles.dialog}>
          {({ close }) => (
            <>
              <header className={styles.header}>
                <div>
                <Heading slot="title" className={styles.title}>
                  Create task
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
                  <X size={18} />
                </Button>
              </header>

              <CreateTaskForm
                node={node}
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
