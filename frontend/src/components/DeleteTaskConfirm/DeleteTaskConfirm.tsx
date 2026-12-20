import { useState } from "react";
import { Button } from "react-aria-components";
import { ApiError, deleteTask, updateTask } from "../../api";
import type { Task } from "../../types/task";
import formStyles from "../../styles/form.module.scss";
import styles from "./DeleteTaskConfirm.module.scss";

type DeleteTaskConfirmProps = {
  task: Task;
  onBack: () => void;
  onCancelled: (task: Task) => void;
  onDeleted: (taskId: string) => void;
};

type PendingAction = "cancel" | "delete" | null;

export default function DeleteTaskConfirm({
  task,
  onBack,
  onCancelled,
  onDeleted,
}: DeleteTaskConfirmProps) {
  const [pending, setPending] = useState<PendingAction>(null);
  const [error, setError] = useState<string | null>(null);

  const isCancelled = task.status === "cancelled";

  async function handleMarkCancelled() {
    setPending("cancel");
    setError(null);

    try {
      onCancelled(await updateTask(task._id, { status: "cancelled" }));
    } catch (err) {
      console.error("Failed to cancel task:", err);
      setError("Could not mark the task as cancelled. Please try again.");
      setPending(null);
    }
  }

  async function handleDelete() {
    setPending("delete");
    setError(null);

    try {
      await deleteTask(task._id);
      onDeleted(task._id);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 404) {
        onDeleted(task._id);
        return;
      }

      console.error("Failed to delete task:", err);
      setError("Could not delete the task. Please try again.");
      setPending(null);
    }
  }

  return (
    <div className={styles.confirm}>
      <p className={styles.intro}>This task will be permanently deleted:</p>
      <p className={styles.taskTitle}>{task.title}</p>
      {!isCancelled && (
        <p className={styles.hint}>
          To keep it for reference, mark it as cancelled instead.
        </p>
      )}

      {error && (
        <p role="alert" className={formStyles.formError}>
          {error}
        </p>
      )}

      <div className={formStyles.actions}>
        <Button
          autoFocus
          className={`${formStyles.secondaryBtn} ${styles.backBtn}`}
          onPress={onBack}
          isDisabled={pending !== null}
        >
          Back
        </Button>
        {!isCancelled && (
          <Button
            className={formStyles.secondaryBtn}
            onPress={handleMarkCancelled}
            isDisabled={pending !== null}
            isPending={pending === "cancel"}
          >
            {pending === "cancel" ? "Saving..." : "Mark as cancelled"}
          </Button>
        )}
        <Button
          className={formStyles.dangerBtn}
          onPress={handleDelete}
          isDisabled={pending !== null}
          isPending={pending === "delete"}
        >
          {pending === "delete" ? "Deleting..." : "Delete permanently"}
        </Button>
      </div>
    </div>
  );
}
