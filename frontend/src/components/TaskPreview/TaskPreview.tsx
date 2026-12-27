import {
  Navigate,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router";
import TaskDialog from "../TaskDialog/TaskDialog";
import type { BoardOutletContext } from "../Board/Board";
import { findTaskBySlug, getTaskSlug } from "../../utils/workspaceSlug";

export default function TaskPreview() {
  const { workspaceSlug, nodeId, taskId } = useParams();
  const { tasks, nodesById, nodeOptions, onTaskUpdated, onTaskDeleted } =
    useOutletContext<BoardOutletContext>();
  const navigate = useNavigate();

  if (tasks === null || nodesById.size === 0) return null;

  const task = taskId ? findTaskBySlug(tasks, taskId) : undefined;
  const node = task ? nodesById.get(task.nodeId) : undefined;

  if (!task || !node) return <Navigate to=".." replace />;

  // The task slug in the URL can be outdated, for example after an edit.
  if (getTaskSlug(task) !== taskId) {
    return (
      <Navigate
        to={`/w/${workspaceSlug}/nodes/${nodeId}/tasks/${getTaskSlug(task)}`}
        replace
      />
    );
  }

  return (
    <TaskDialog
      node={node}
      task={task}
      nodeOptions={nodeOptions}
      onUpdated={onTaskUpdated}
      onDeleted={(taskId) => {
        onTaskDeleted(taskId);
        navigate("..");
      }}
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) navigate("..");
      }}
    />
  );
}
