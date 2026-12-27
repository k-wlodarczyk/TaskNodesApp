import {
  Button,
  DialogTrigger,
  Input,
  SearchField,
} from "react-aria-components";
import styles from "./Board.module.scss";
import { Plus, Search } from "lucide-react";
import { TASK_STATUS_LABELS, TASK_STATUSES, type Task } from "../../types/task";
import { useEffect, useMemo, useState } from "react";
import { getTasks } from "../../api";
import TaskCard from "../TaskCard/TaskCard";
import TaskDialog from "../TaskDialog/TaskDialog";
import type { TaskNode } from "../../types/node";
import { getNodePath } from "../../utils/getNodePath";
import { findNodeBySlug, getTaskSlug } from "../../utils/workspaceSlug";
import { flattenNodeTree } from "../../utils/flattenNodeTree";
import { Outlet, useParams } from "react-router";

type TasksResult =
  | { nodeId: string; status: "success"; tasks: Task[] }
  | { nodeId: string; status: "error"; message: string };

type BoardProps = {
  nodes: TaskNode[];
};

export type BoardOutletContext = {
  tasks: Task[] | null;
  nodesById: Map<string, TaskNode>;
  nodeOptions: TaskNode[];
  onTaskUpdated: (task: Task) => void;
  onTaskDeleted: (taskId: string) => void;
};

export default function Board({ nodes }: BoardProps) {
  const { workspaceSlug, nodeId } = useParams();
  const [result, setResult] = useState<TasksResult | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const nodesById = useMemo(
    () => new Map(nodes.map((node) => [node._id, node])),
    [nodes],
  );

  const nodeOptions = useMemo(() => flattenNodeTree(nodes), [nodes]);

  const selectedNode = nodeId ? (findNodeBySlug(nodes, nodeId) ?? null) : null;
  const selectedNodeId = selectedNode?._id ?? null;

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

  function handleTaskCreated(task: Task) {
    setIsCreateOpen(false);
    setResult((prev) =>
      prev?.status === "success" && prev.nodeId === task.nodeId
        ? { ...prev, tasks: [...prev.tasks, task] }
        : prev,
    );
  }

  function handleTaskUpdated(task: Task) {
    setResult((prev) => {
      if (prev?.status !== "success") return prev;

      const taskNode = nodesById.get(task.nodeId);
      const isInSubtree =
        task.nodeId === prev.nodeId ||
        (taskNode?.ancestors.includes(prev.nodeId) ?? false);

      return {
        ...prev,
        tasks: isInSubtree
          ? prev.tasks.map((t) => (t._id === task._id ? task : t))
          : prev.tasks.filter((t) => t._id !== task._id),
      };
    });
  }

  function handleTaskDeleted(taskId: string) {
    setResult((prev) =>
      prev?.status === "success"
        ? { ...prev, tasks: prev.tasks.filter((t) => t._id !== taskId) }
        : prev,
    );
  }

  return (
    <main className={styles.board}>
      <div className={styles.toolbar}>
        <SearchField aria-label="Search tasks" className={styles.search}>
          <Search size={16} className={styles.searchIcon} />
          <Input placeholder="Search tasks..." className={styles.searchInput} />
        </SearchField>

        <DialogTrigger isOpen={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <Button className={styles.primaryBtn} isDisabled={!selectedNode}>
            <Plus size={16} />
            Create task
          </Button>
          {selectedNode && (
            <TaskDialog node={selectedNode} onCreated={handleTaskCreated} />
          )}
        </DialogTrigger>
      </div>

      {!selectedNodeId && (
        <p className={styles.message}>Select a node to see tasks.</p>
      )}

      {isLoading && <p className={styles.message}>Loading tasks...</p>}

      {current?.status === "error" && (
        <p className={styles.message}>{current.message}</p>
      )}

      {current?.status === "success" && (
        <div className={styles.columns} data-testid="board-columns">
          {TASK_STATUSES.map((status) => {
            const columnTasks = current.tasks.filter(
              (task) => task.status === status,
            );

            return (
              <section
                key={status}
                className={styles.column}
                aria-labelledby={`column-${status}`}
              >
                <h3 id={`column-${status}`} className={styles.columnTitle}>
                  {TASK_STATUS_LABELS[status]}
                  <span> ({columnTasks.length})</span>
                </h3>
                <ul className={styles.taskList}>
                  {columnTasks.map((task) => (
                    <li key={task._id}>
                      <TaskCard
                        task={task}
                        nodePath={getNodePath(
                          task.nodeId,
                          current.nodeId,
                          nodesById,
                        )}
                        href={`/w/${workspaceSlug}/nodes/${nodeId}/tasks/${getTaskSlug(task)}`}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      <Outlet
        context={
          {
            tasks: current?.status === "success" ? current.tasks : null,
            nodesById,
            nodeOptions,
            onTaskUpdated: handleTaskUpdated,
            onTaskDeleted: handleTaskDeleted,
          } satisfies BoardOutletContext
        }
      />
    </main>
  );
}
