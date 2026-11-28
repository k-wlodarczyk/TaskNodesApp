import { CalendarDays } from "lucide-react";
import type { Task } from "../../types/task";
import styles from "./TaskCard.module.scss";

const deadlineFormatter = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

type TaskCardProps = {
  task: Task;
};

export default function TaskCard({ task }: TaskCardProps) {
  return (
    <article className={styles.card}>
      <h4 className={styles.title}>{task.title}</h4>

      {task.description && (
        <p className={styles.description}>{task.description}</p>
      )}

      {task.deadline && (
        <p className={styles.meta}>
          <CalendarDays size={14} aria-hidden />
          <time dateTime={task.deadline}>
            {deadlineFormatter.format(new Date(task.deadline))}
          </time>
        </p>
      )}
    </article>
  );
}
