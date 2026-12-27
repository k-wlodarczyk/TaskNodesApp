import { CalendarDays } from "lucide-react";
import type { Task, TaskStatus } from "../../types/task";
import TaskCardMenu from "../TaskCardMenu/TaskCardMenu";
import styles from "./TaskCard.module.scss";
import { APP_LOCALE } from "../../config/locale";
import { Link } from "react-aria-components";

const deadlineFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

type TaskCardProps = {
  task: Task;
  nodePath: string[];
  href: string;
  onMoveTo: (status: TaskStatus) => void;
};

export default function TaskCard({
  task,
  nodePath,
  href,
  onMoveTo,
}: TaskCardProps) {
  const pathLabel = nodePath.join(" → ");

  return (
    <article
      className={styles.card}
      aria-labelledby={`task-title-${task._id}`}
      aria-describedby={
        task.description ? `task-description-${task._id}` : undefined
      }
    >
      {nodePath.length > 0 && (
        <p className={styles.path} title={pathLabel}>
          {pathLabel}
        </p>
      )}

      <h4 id={`task-title-${task._id}`} className={styles.title}>
        <Link href={href} className={styles.titleLink}>
          {task.title}
        </Link>
      </h4>

      {task.description && (
        <p id={`task-description-${task._id}`} className={styles.description}>
          {task.description}
        </p>
      )}

      {task.deadline && (
        <p className={styles.meta}>
          <CalendarDays size={14} aria-hidden />
          <time dateTime={task.deadline}>
            {deadlineFormatter.format(new Date(task.deadline))}
          </time>
        </p>
      )}

      <TaskCardMenu task={task} onMoveTo={onMoveTo} />
    </article>
  );
}
