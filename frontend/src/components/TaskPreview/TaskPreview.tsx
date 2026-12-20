import {
  Navigate,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router";
import TaskDialog from "../TaskDialog/TaskDialog";
import type { BoardOutletContext } from "../Board/Board";

export default function TaskPreview() {
  const { taskId } = useParams();
  const { tasks, nodesById, nodeOptions, onTaskUpdated, onTaskDeleted } =
    useOutletContext<BoardOutletContext>();
  const navigate = useNavigate();

  if (tasks === null || nodesById.size === 0) return null;

  const task = tasks.find((t) => t._id === taskId);
  const node = task ? nodesById.get(task.nodeId) : undefined;

  if (!task || !node) return <Navigate to=".." replace />;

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
