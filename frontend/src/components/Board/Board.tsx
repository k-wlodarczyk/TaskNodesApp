import { Button, Input, SearchField } from "react-aria-components";
import styles from "./Board.module.scss";
import { Plus, Search } from "lucide-react";
import { TASK_STATUS_LABELS, TASK_STATUSES, type Task } from "../../types/task";
import { useEffect, useState } from "react";
import { getTasks } from "../../api";
import TaskCard from "../TaskCard/TaskCard";

type BoardProps = {
  selectedNodeId: string | null;
};

type TasksResult =
  | { nodeId: string; status: "success"; tasks: Task[] }
  | { nodeId: string; status: "error"; message: string };

export default function Board({ selectedNodeId }: BoardProps) {
  const [result, setResult] = useState<TasksResult | null>(null);

  useEffect(() => {
    if (!selectedNodeId) return;

    let ignore = false;

    getTasks(selectedNodeId)
      .then((tasks) => {
        if (!ignore) {
          setResult({ nodeId: selectedNodeId, status: "success", tasks });
        }
      })
      .catch((err: unknown) => {
        console.error("Failed to load tasks: ", err);
        if (!ignore) {
          setResult({
            nodeId: selectedNodeId,
            status: "error",
            message: "Could not load tasks. Please try again later.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [selectedNodeId]);

  const current = result?.nodeId === selectedNodeId ? result : null;
  const isLoading = selectedNodeId !== null && current === null;

  return (
    <main className={styles.board}>
      <div className={styles.toolbar}>
        <SearchField aria-label="Search tasks" className={styles.search}>
          <Search size={16} className={styles.searchIcon} />
          <Input placeholder="Search tasks..." className={styles.searchInput} />
        </SearchField>

        <Button className={styles.primaryBtn}>
          <Plus size={16} />
          Create task
        </Button>
      </div>

      {!selectedNodeId && (
        <p className={styles.message}>Select a node to see tasks.</p>
      )}

      {isLoading && <p className={styles.message}>Loading tasks...</p>}

      {current?.status === "error" && (
        <p className={styles.message}>{current.message}</p>
      )}

      {current?.status === "success" && (
        <div className={styles.columns}>
          {TASK_STATUSES.map((status) => {
            const columnTasks = current.tasks.filter(
              (task) => task.status === status,
            );

            return (
              <section key={status} className={styles.column}>
                <h3 className={styles.columnTitle}>
                  {TASK_STATUS_LABELS[status]}
                  <span className={styles.count}> ({columnTasks.length})</span>
                </h3>
                <ul className={styles.taskList}>
                  {columnTasks.map((task) => (
                    <li key={task._id}>
                      <TaskCard task={task} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
