import { useRef, useState } from "react";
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
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  type FormProps,
} from "react-aria-components";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ApiError, createTask } from "../../api";
import {
  TASK_STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from "../../types/task";
import {
  getLocalTimeZone,
  Time,
  today,
  toCalendarDateTime,
} from "@internationalized/date";
import type { TaskNode } from "../../types/node";
import styles from "./CreateTaskForm.module.scss";
import ClearDateButton from "../ClearDateButton/ClearDateButton";

type CreateTaskFormProps = {
  node: TaskNode;
  onCreated: (task: Task) => void;
  onCancel: () => void;
};

const END_OF_DAY = new Time(23, 59);

function isPartiallyFilled(container: HTMLElement | null) {
  if (!container) return false;

  const segments = [...container.querySelectorAll('[role="spinbutton"]')];
  const filled = segments.filter((s) => !s.hasAttribute("data-placeholder"));

  return filled.length > 0 && filled.length < segments.length;
}

export default function CreateTaskForm({
  node,
  onCreated,
  onCancel,
}: CreateTaskFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const deadlineInputRef = useRef<HTMLDivElement>(null);

  const defaultDeadline = toCalendarDateTime(
    today(getLocalTimeZone()),
    END_OF_DAY,
  );

  const handleSubmit: FormProps["onSubmit"] = async (event) => {
    event.preventDefault();
    setFormError(null);
    const formData = new FormData(event.currentTarget);

    const deadlineValue = String(formData.get("deadline") ?? "");
    const deadline = deadlineValue
      ? new Date(deadlineValue).toISOString()
      : undefined;

    if (isPartiallyFilled(deadlineInputRef.current)) {
      setFieldErrors({ deadline: "Enter a complete date and time." });
      return;
    }

    setIsSubmitting(true);

    try {
      const task = await createTask({
        nodeId: node._id,
        title: String(formData.get("title")),
        description: String(formData.get("description") ?? ""),
        status: formData.get("status") as TaskStatus,
        deadline,
      });
      onCreated(task);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setFieldErrors({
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
      validationErrors={fieldErrors}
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
      <DatePicker
        name="deadline"
        granularity="minute"
        placeholderValue={defaultDeadline}
        className={styles.field}
      >
        <Label className={styles.label}>Deadline</Label>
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
            <ClearDateButton className={styles.calendarBtn} />
            <Button className={styles.calendarBtn}>
              <CalendarDays size={16} aria-hidden />
            </Button>
          </div>
        </Group>
        <FieldError className={styles.fieldError} />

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
