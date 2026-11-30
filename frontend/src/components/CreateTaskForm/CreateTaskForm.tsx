import { useState } from "react";
import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  TextArea,
  TextField,
  type FormProps,
} from "react-aria-components";
import { ChevronDown } from "lucide-react";
import { ApiError, createTask } from "../../api";
import {
  TASK_STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from "../../types/task";
import type { TaskNode } from "../../types/node";
import styles from "./CreateTaskForm.module.scss";

type CreateTaskFormProps = {
  node: TaskNode;
  onCreated: (task: Task) => void;
  onCancel: () => void;
};

export default function CreateTaskForm({
  node,
  onCreated,
  onCancel,
}: CreateTaskFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit: FormProps["onSubmit"] = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    setIsSubmitting(true);
    setServerErrors({});
    setFormError(null);

    try {
      const task = await createTask({
        nodeId: node._id,
        title: String(formData.get("title")),
        description: String(formData.get("description") ?? ""),
        status: formData.get("status") as TaskStatus,
      });
      onCreated(task);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setServerErrors({
          title: "A task with this title already exists in this node.",
        });
      } else {
        console.error("Failed to create task:", err);
        setFormError("Could not create task. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form
      className={styles.form}
      onSubmit={handleSubmit}
      validationErrors={serverErrors}
    >
      <TextField
        name="title"
        isRequired
        maxLength={200}
        validate={(value) => (value.trim() ? null : "Title is required")}
        autoFocus
        className={styles.field}
      >
        <Label className={styles.label}>Title (required)</Label>
        <Input className={styles.input} placeholder="Enter task title..." />
        <FieldError className={styles.fieldError} />
      </TextField>

      <TextField name="description" maxLength={5000} className={styles.field}>
        <Label className={styles.label}>Description</Label>
        <TextArea
          className={styles.input}
          rows={4}
          placeholder="Enter description..."
        />
      </TextField>

      <Select name="status" defaultValue="to_do" className={styles.field}>
        <Label className={styles.label}>Status</Label>
        <Button className={styles.selectButton}>
          <SelectValue />
          <ChevronDown size={16} aria-hidden />
        </Button>
        <Popover className={styles.popover}>
          <ListBox className={styles.listBox}>
            {TASK_STATUSES.map((status) => (
              <ListBoxItem key={status} id={status} className={styles.option}>
                {TASK_STATUS_LABELS[status]}
              </ListBoxItem>
            ))}
          </ListBox>
        </Popover>
      </Select>

      <div className={styles.actions}>
        <Button
          className={styles.secondaryBtn}
          onPress={onCancel}
          isDisabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className={styles.primaryBtn}
          isPending={isSubmitting}
        >
          {isSubmitting ? "Creating..." : "Create task"}
        </Button>
      </div>

      {formError && (
        <p role="alert" className={styles.formError}>
          {formError}
        </p>
      )}
    </Form>
  );
}
