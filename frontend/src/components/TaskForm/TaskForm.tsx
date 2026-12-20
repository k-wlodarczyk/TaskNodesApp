import { useRef, useState, type CSSProperties } from "react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  FieldError,
  Form,
  Group,
  Heading,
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
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Trash,
} from "lucide-react";
import {
  getLocalTimeZone,
  parseAbsoluteToLocal,
  Time,
  today,
  toCalendarDateTime,
} from "@internationalized/date";
import { ApiError, createTask, updateTask } from "../../api";
import {
  TASK_STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from "../../types/task";
import type { TaskNode } from "../../types/node";
import ClearDateButton from "../ClearDateButton/ClearDateButton";
import formStyles from "../../styles/form.module.scss";
import styles from "./TaskForm.module.scss";

export type TaskFormMode = "create" | "view" | "edit";

type TaskFormProps = {
  mode: TaskFormMode;
  node: TaskNode;
  task?: Task;
  nodeOptions?: TaskNode[];
  onCreated?: (task: Task) => void;
  onUpdated?: (task: Task) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onCancel: () => void;
};

const END_OF_DAY = new Time(23, 59);

function isPartiallyFilled(container: HTMLElement | null) {
  if (!container) return false;

  const segments = [...container.querySelectorAll('[role="spinbutton"]')];
  const filled = segments.filter((s) => !s.hasAttribute("data-placeholder"));

  return filled.length > 0 && filled.length < segments.length;
}

function toDeadlineValue(deadline: string | null | undefined) {
  return deadline ? toCalendarDateTime(parseAbsoluteToLocal(deadline)) : null;
}

export default function TaskForm({
  mode,
  node,
  task,
  nodeOptions = [],
  onCreated,
  onUpdated,
  onEdit,
  onDelete,
  onCancel,
}: TaskFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const deadlineInputRef = useRef<HTMLDivElement>(null);

  const isReadOnly = mode === "view";

  const defaultDeadline = toCalendarDateTime(
    today(getLocalTimeZone()),
    END_OF_DAY,
  );

  const handleSubmit: FormProps["onSubmit"] = async (event) => {
    event.preventDefault();
    setFormError(null);

    if (isPartiallyFilled(deadlineInputRef.current)) {
      setFieldErrors({ deadline: "Enter a complete date and time." });
      return;
    }
    const formData = new FormData(event.currentTarget);
    const deadlineValue = String(formData.get("deadline") ?? "");
    const deadline = deadlineValue
      ? new Date(deadlineValue).toISOString()
      : undefined;

    const fields = {
      title: String(formData.get("title")),
      description: String(formData.get("description") ?? ""),
      status: formData.get("status") as TaskStatus,
    };

    setIsSubmitting(true);

    try {
      if (mode === "edit" && task) {
        const updated = await updateTask(task._id, {
          ...fields,
          nodeId: String(formData.get("nodeId")),
          deadline: deadline ?? null,
        });
        onUpdated?.(updated);
      } else {
        const created = await createTask({
          ...fields,
          nodeId: node._id,
          deadline,
        });
        onCreated?.(created);
      }
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setFieldErrors({
          title:
            mode === "edit"
              ? "A task with this title already exists in the selected node."
              : "A task with this title already exists in this node.",
        });
      } else {
        console.error("Failed to save task:", err);
        setFormError(
          mode === "edit"
            ? "Could not save changes. Please try again."
            : "Could not create task. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form
      className={formStyles.form}
      onSubmit={handleSubmit}
      validationErrors={fieldErrors}
    >
      {mode === "edit" && (
        <Select
          name="nodeId"
          defaultValue={task?.nodeId}
          isRequired
          onChange={() => setFieldErrors({})}
          className={formStyles.field}
        >
          <Label className={formStyles.label}>Node</Label>
          <Button className={styles.selectButton}>
            <SelectValue />
            <ChevronDown size={16} aria-hidden />
          </Button>
          <Popover className={styles.popover}>
            <ListBox className={styles.listBox} items={nodeOptions}>
              {(option) => (
                <ListBoxItem
                  id={option._id}
                  textValue={option.name}
                  className={`${styles.option} ${styles.nodeOption}`}
                  style={{ "--depth": option.depth } as CSSProperties}
                >
                  {option.name}
                </ListBoxItem>
              )}
            </ListBox>
          </Popover>
        </Select>
      )}
      <TextField
        name="title"
        isRequired
        maxLength={200}
        validate={(value) => (value.trim() ? null : "Title is required")}
        autoFocus={!isReadOnly}
        isReadOnly={isReadOnly}
        defaultValue={task?.title}
        className={formStyles.field}
      >
        <Label className={formStyles.label}>
          {isReadOnly ? "Title" : "Title (required)"}
        </Label>
        <Input
          className={formStyles.input}
          placeholder={isReadOnly ? undefined : "Enter task title..."}
        />
        <FieldError className={formStyles.fieldError} />
      </TextField>

      <TextField
        name="description"
        maxLength={5000}
        isReadOnly={isReadOnly}
        defaultValue={task?.description}
        className={formStyles.field}
      >
        <Label className={formStyles.label}>Description</Label>
        <TextArea
          className={formStyles.input}
          rows={4}
          placeholder={isReadOnly ? undefined : "Enter description..."}
        />
      </TextField>

      <Select
        name="status"
        defaultValue={task?.status ?? "to_do"}
        isDisabled={isReadOnly}
        className={formStyles.field}
      >
        <Label className={formStyles.label}>Status</Label>
        <Button className={styles.selectButton}>
          <SelectValue />
          {!isReadOnly && <ChevronDown size={16} aria-hidden />}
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

      {isReadOnly && !task?.deadline ? (
        <div className={formStyles.field}>
          <span className={formStyles.label}>Deadline</span>
          <p className={formStyles.readOnlyValue}>No deadline</p>
        </div>
      ) : (
        <DatePicker
          name="deadline"
          granularity="minute"
          placeholderValue={defaultDeadline}
          defaultValue={toDeadlineValue(task?.deadline)}
          isReadOnly={isReadOnly}
          className={formStyles.field}
        >
          <Label className={formStyles.label}>Deadline</Label>
          <Group className={styles.dateField}>
            <DateInput ref={deadlineInputRef} className={styles.dateInput}>
              {(segment) => (
                <DateSegment segment={segment} className={styles.dateSegment}>
                  {({ text, type, isPlaceholder }) => {
                    if (!isPlaceholder) return text;
                    if (type === "hour") return "hh";
                    if (type === "minute") return "mm";
                    return text;
                  }}
                </DateSegment>
              )}
            </DateInput>
            <div className={styles.dateActions}>
              {!isReadOnly && (
                <>
                  <ClearDateButton className={styles.calendarBtn} />
                  <Button className={styles.calendarBtn}>
                    <CalendarDays size={16} aria-hidden />
                  </Button>
                </>
              )}
            </div>
          </Group>
          <FieldError className={formStyles.fieldError} />

          <Popover className={styles.calendarPopover}>
            <Dialog className={styles.calendarDialog}>
              <Calendar>
                <header className={styles.calendarHeader}>
                  <Button slot="previous" className={styles.calendarNav}>
                    <ChevronLeft size={16} aria-hidden />
                  </Button>
                  <Heading className={styles.calendarHeading} />
                  <Button slot="next" className={styles.calendarNav}>
                    <ChevronRight size={16} aria-hidden />
                  </Button>
                </header>
                <CalendarGrid className={styles.calendarGrid}>
                  {(date) => (
                    <CalendarCell date={date} className={styles.calendarCell} />
                  )}
                </CalendarGrid>
              </Calendar>
            </Dialog>
          </Popover>
        </DatePicker>
      )}

      <div className={formStyles.actions}>
        {isReadOnly && (
          <div className={styles.deleteBtnSection}>
            <Button className={formStyles.deleteBtn} onPress={onDelete}>
              <Trash size={16} aria-hidden />
              Delete task
            </Button>
          </div>
        )}
        <div className={styles.actionBtnsSection}>
          <Button
            className={formStyles.secondaryBtn}
            onPress={onCancel}
            isDisabled={isSubmitting}
          >
            {mode === "edit" ? "Discard changes" : "Cancel"}
          </Button>
          {isReadOnly ? (
            <Button className={formStyles.primaryBtn} onPress={onEdit}>
              Edit task
            </Button>
          ) : (
            <Button
              type="submit"
              className={formStyles.primaryBtn}
              isPending={isSubmitting}
            >
              {mode === "edit"
                ? isSubmitting
                  ? "Saving..."
                  : "Save changes"
                : isSubmitting
                  ? "Creating..."
                  : "Create task"}
            </Button>
          )}
        </div>
      </div>

      {formError && (
        <p role="alert" className={formStyles.formError}>
          {formError}
        </p>
      )}
    </Form>
  );
}
