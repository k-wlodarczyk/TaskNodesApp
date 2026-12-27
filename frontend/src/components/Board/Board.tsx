import {
  Button,
  DialogTrigger,
  Input,
  SearchField,
} from "react-aria-components";
import styles from "./Board.module.scss";
import { Menu, Plus, Search } from "lucide-react";
import { TASK_STATUSES, type Task, type TaskStatus } from "../../types/task";
import { useEffect, useMemo, useState } from "react";
import { getTasks, moveTask } from "../../api";
import TaskColumn from "../TaskColumn/TaskColumn";
import TaskDialog from "../TaskDialog/TaskDialog";
import type { TaskNode } from "../../types/node";
import { findNodeBySlug, getTaskSlug } from "../../utils/workspaceSlug";
import { flattenNodeTree } from "../../utils/flattenNodeTree";
import { Outlet, useParams } from "react-router";

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a._id < b._id ? -1 : 1;
  });
}

type TasksResult =
  | { nodeId: string; status: "success"; tasks: Task[] }
  | { nodeId: string; status: "error"; message: string };

type BoardProps = {
  nodes: TaskNode[];
  onOpenNodes?: () => void;
};

export type BoardOutletContext = {
  tasks: Task[] | null;
  nodesById: Map<string, TaskNode>;
  nodeOptions: TaskNode[];
  onTaskUpdated: (task: Task) => void;
  onTaskDeleted: (taskId: string) => void;
};

export default function Board({ nodes, onOpenNodes }: BoardProps) {
  const { workspaceSlug, nodeId } = useParams();
  const [result, setResult] = useState<TasksResult | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((key) => key + 1);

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
  }, [selectedNodeId, reloadKey]);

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
          ? sortTasks(prev.tasks.map((t) => (t._id === task._id ? task : t)))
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

  function handleMove(
    status: TaskStatus,
    taskId: string,
    prevId: string | null,
    nextId: string | null,
  ) {
    setResult((prev) => {
      if (prev?.status !== "success") return prev;

      const task = prev.tasks.find((t) => t._id === taskId);
      if (!task) return prev;

      const prevOrder = prevId
        ? prev.tasks.find((t) => t._id === prevId)?.order
        : undefined;
      const nextOrder = nextId
        ? prev.tasks.find((t) => t._id === nextId)?.order
        : undefined;

      let newOrder: number;
      if (prevOrder !== undefined && nextOrder !== undefined) {
        newOrder = (prevOrder + nextOrder) / 2;
      } else if (prevOrder !== undefined) {
        newOrder = prevOrder + 1;
      } else if (nextOrder !== undefined) {
        newOrder = nextOrder - 1;
      } else {
        // No neighbours: the end of the column, same as on the backend.
        const columnOrders = prev.tasks
          .filter((t) => t.status === status && t._id !== taskId)
          .map((t) => t.order);
        newOrder = Math.max(-1, ...columnOrders) + 1;
      }

      const tasks = prev.tasks.map((t) =>
        t._id === taskId ? { ...t, status, order: newOrder } : t,
      );
      return { ...prev, tasks: sortTasks(tasks) };
    });

    moveTask(taskId, status, prevId, nextId)
      .then((updated) => {
        setResult((prev) =>
          prev?.status === "success"
            ? {
                ...prev,
                tasks: sortTasks(
                  prev.tasks.map((t) => (t._id === updated._id ? updated : t)),
                ),
              }
            : prev,
        );
      })
      .catch((err: unknown) => {
        console.error("Failed to move task: ", err);
        reload();
      });
  }

  const taskHref = (task: Task) =>
    `/w/${workspaceSlug}/nodes/${nodeId}/tasks/${getTaskSlug(task)}`;

  return (
    <main className={styles.board}>
      <div className={styles.toolbar}>
        {onOpenNodes && (
          <Button
            className={styles.nodesBtn}
            aria-label={
              selectedNode ? `Nodes, current: ${selectedNode.name}` : "Select node"
            }
            onPress={onOpenNodes}
          >
            <Menu size={16} aria-hidden />
            <span className={styles.nodesBtnLabel}>
              {selectedNode?.name ?? "Select node"}
            </span>
          </Button>
        )}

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
          {TASK_STATUSES.map((status) => (
            <TaskColumn
              key={status}
              status={status}
              tasks={current.tasks.filter((task) => task.status === status)}
              nodesById={nodesById}
              selectedNodeId={current.nodeId}
              taskHref={taskHref}
              onMove={handleMove}
            />
          ))}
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
