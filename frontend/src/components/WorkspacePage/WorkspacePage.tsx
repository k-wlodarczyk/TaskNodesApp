import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useMatch, useNavigate } from "react-router";
import { useNodes } from "../../hooks/useNodes";
import type { Workspace } from "../../types/workspace";
import { saveLastWorkspaceId } from "../../utils/lastWorkspace";
import { getWorkspacePath } from "../../utils/workspaceSlug";
import Board from "../Board/Board";
import Sidebar from "../Sidebar/Sidebar";
import TaskPreview from "../TaskPreview/TaskPreview";
import WorkspaceSettings from "../WorkspaceSettings/WorkspaceSettings";
import styles from "./WorkspacePage.module.scss";

type WorkspacePageProps = {
  workspace: Workspace;
  onWorkspaceUpdated: (workspace: Workspace) => void;
};

export default function WorkspacePage({
  workspace,
  onWorkspaceUpdated,
}: WorkspacePageProps) {
  const { nodes, isLoading, error, addNode, updateNode } = useNodes(
    workspace._id,
  );
  const navigate = useNavigate();

  const workspacePath = getWorkspacePath(workspace);
  const nodeMatch = useMatch("/w/:workspaceSlug/nodes/:nodeId/*");
  const selectedNodeId = nodeMatch?.params.nodeId ?? null;
  const isSettingsOpen = useMatch("/w/:workspaceSlug/settings") !== null;

  const [lastNodeId, setLastNodeId] = useState(selectedNodeId);
  if (selectedNodeId !== null && selectedNodeId !== lastNodeId) {
    setLastNodeId(selectedNodeId);
  }

  const boardPath = lastNodeId
    ? `${workspacePath}/nodes/${lastNodeId}`
    : workspacePath;

  useEffect(() => {
    saveLastWorkspaceId(workspace._id);
  }, [workspace._id]);

  return (
    <div className={styles.workspace}>
      <Sidebar
        workspaceId={workspace._id}
        nodes={nodes}
        isLoading={isLoading}
        error={error}
        selectedNodeId={selectedNodeId}
        isDisabled={isSettingsOpen}
        onSelectNode={(nodeId) => navigate(`${workspacePath}/nodes/${nodeId}`)}
        onNodeCreated={(node) => {
          addNode(node);
          navigate(`${workspacePath}/nodes/${node._id}`);
        }}
        onNodeUpdated={updateNode}
      />
      <Routes>
        <Route index element={<Board nodes={nodes} />} />
        <Route path="nodes/:nodeId" element={<Board nodes={nodes} />}>
          <Route path="tasks/:taskId" element={<TaskPreview />} />
        </Route>
        {workspace.role === "owner" && (
          <Route
            path="settings"
            element={
              <WorkspaceSettings
                workspace={workspace}
                backHref={boardPath}
                onUpdated={onWorkspaceUpdated}
              />
            }
          />
        )}
        <Route path="*" element={<Navigate to={workspacePath} replace />} />
      </Routes>
    </div>
  );
}
