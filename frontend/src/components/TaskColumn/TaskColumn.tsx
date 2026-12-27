import {
  DropIndicator,
  GridList,
  GridListItem,
  useDragAndDrop,
  type DropItem,
  type TextDropItem,
} from "react-aria-components";
import { TASK_STATUS_LABELS, type Task, type TaskStatus } from "../../types/task";
import type { TaskNode } from "../../types/node";
import { getNodePath } from "../../utils/getNodePath";
import TaskCard from "../TaskCard/TaskCard";
import styles from "./TaskColumn.module.scss";

type TaskColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  nodesById: Map<string, TaskNode>;
  selectedNodeId: string;
  taskHref: (task: Task) => string;
  onMove: (
    status: TaskStatus,
    taskId: string,
    prevId: string | null,
    nextId: string | null,
  ) => void;
};

function moveWithin(
  tasks: Task[],
  draggedId: string,
  targetId: string,
  position: "before" | "after",
): Task[] {
  const dragged = tasks.find((t) => t._id === draggedId);
  if (!dragged) return tasks;

  const without = tasks.filter((t) => t._id !== draggedId);
  const targetIndex = without.findIndex((t) => t._id === targetId);
  if (targetIndex === -1) return tasks;

  const insertAt = position === "before" ? targetIndex : targetIndex + 1;
  without.splice(insertAt, 0, dragged);
  return without;
}

async function droppedIds(items: DropItem[]): Promise<string[]> {
  const texts = items.filter(
    (item): item is TextDropItem =>
      item.kind === "text" && item.types.has("task-id"),
  );
  return Promise.all(texts.map((item) => item.getText("task-id")));
}

export default function TaskColumn({
  status,
  tasks,
  nodesById,
  selectedNodeId,
  taskHref,
  onMove,
}: TaskColumnProps) {
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ "task-id": String(key) })),
    acceptedDragTypes: ["task-id"],
    getDropOperation: () => "move",
    // Reorder inside this column: the dragged card already lives here.
    onReorder(e) {
      const draggedId = String([...e.keys][0]);
      const newOrder = moveWithin(
        tasks,
        draggedId,
        String(e.target.key),
        e.target.dropPosition === "before" ? "before" : "after",
      );
      const index = newOrder.findIndex((t) => t._id === draggedId);
      if (index === -1) return;

      const prevId = newOrder[index - 1]?._id ?? null;
      const nextId = newOrder[index + 1]?._id ?? null;
      onMove(status, draggedId, prevId, nextId);
    },
    // Dropped from another column onto a card: place relative to that card.
    async onInsert(e) {
      const ids = await droppedIds([...e.items]);
      const targetIndex = tasks.findIndex(
        (t) => t._id === String(e.target.key),
      );
      const prevId =
        e.target.dropPosition === "before"
          ? (tasks[targetIndex - 1]?._id ?? null)
          : (tasks[targetIndex]?._id ?? null);
      const nextId =
        e.target.dropPosition === "before"
          ? (tasks[targetIndex]?._id ?? null)
          : (tasks[targetIndex + 1]?._id ?? null);

      ids.forEach((id) => onMove(status, id, prevId, nextId));
    },
    // Dropped onto an empty column.
    async onRootDrop(e) {
      const ids = await droppedIds([...e.items]);
      ids.forEach((id) => onMove(status, id, null, null));
    },
    renderDropIndicator: (target) => (
      <DropIndicator target={target} className={styles.dropIndicator} />
    ),
    // Drag image: the card itself, not the browser's default (which shows the
    // card link's URL).
    renderDragPreview: (items) => {
      const id = items[0]?.["task-id"];
      const task = tasks.find((t) => t._id === id);
      if (!task) return <div className={styles.dragPreview} />;

      const path = getNodePath(task.nodeId, selectedNodeId, nodesById);
      return (
        <div className={styles.dragPreview}>
          {path.length > 0 && (
            <span className={styles.dragPreviewPath}>{path.join(" → ")}</span>
          )}
          <span className={styles.dragPreviewTitle}>{task.title}</span>
        </div>
      );
    },
  });

  return (
    <section className={styles.column} aria-labelledby={`column-${status}`}>
      <h3 id={`column-${status}`} className={styles.columnTitle}>
        {TASK_STATUS_LABELS[status]} <span>({tasks.length})</span>
      </h3>
      <GridList
        aria-label={TASK_STATUS_LABELS[status]}
        items={tasks}
        dragAndDropHooks={dragAndDropHooks}
        selectionMode="none"
        className={({ isDropTarget }) =>
          isDropTarget ? `${styles.taskList} ${styles.over}` : styles.taskList
        }
        renderEmptyState={() => <div className={styles.empty} />}
      >
        {(task) => (
          <GridListItem
            id={task._id}
            textValue={task.title}
            className={styles.item}
          >
            <TaskCard
              task={task}
              nodePath={getNodePath(task.nodeId, selectedNodeId, nodesById)}
              href={taskHref(task)}
              onMoveTo={(newStatus) => onMove(newStatus, task._id, null, null)}
            />
          </GridListItem>
        )}
      </GridList>
    </section>
  );
}
