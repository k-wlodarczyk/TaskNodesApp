import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useMatch, useNavigate } from "react-router";
import { useNodes } from "../../hooks/useNodes";
import type { Workspace } from "../../types/workspace";
import { saveLastWorkspaceId } from "../../utils/lastWorkspace";
import {
  findNodeBySlug,
  getNodeSlug,
  getWorkspacePath,
} from "../../utils/workspaceSlug";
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
  const selectedNodeSlug = nodeMatch?.params.nodeId ?? null;
  const selectedNode = selectedNodeSlug
    ? (findNodeBySlug(nodes, selectedNodeSlug) ?? null)
    : null;
  const selectedNodeId = selectedNode?._id ?? null;
  const isSettingsOpen = useMatch("/w/:workspaceSlug/settings") !== null;

  const [lastNodeSlug, setLastNodeSlug] = useState(selectedNodeSlug);
  if (selectedNodeSlug !== null && selectedNodeSlug !== lastNodeSlug) {
    setLastNodeSlug(selectedNodeSlug);
  }

  const boardPath = lastNodeSlug
    ? `${workspacePath}/nodes/${lastNodeSlug}`
    : workspacePath;

  // The node slug in the URL can be outdated, for example after a rename.
  const rest = nodeMatch?.params["*"];
  const isNodeSlugOutdated =
    selectedNode !== null && selectedNodeSlug !== getNodeSlug(selectedNode);
  const freshNodePath = selectedNode
    ? `${workspacePath}/nodes/${getNodeSlug(selectedNode)}${
        rest ? `/${rest}` : ""
      }`
    : workspacePath;

  useEffect(() => {
    saveLastWorkspaceId(workspace._id);
  }, [workspace._id]);

  return (
    <div className={styles.workspace}>
      {isNodeSlugOutdated && <Navigate to={freshNodePath} replace />}
      <Sidebar
        workspaceId={workspace._id}
        nodes={nodes}
        isLoading={isLoading}
        error={error}
        selectedNodeId={selectedNodeId}
        isDisabled={isSettingsOpen}
        onSelectNode={(nodeId) => {
          const node = nodes.find((n) => n._id === nodeId);
          if (node) navigate(`${workspacePath}/nodes/${getNodeSlug(node)}`);
        }}
        onNodeCreated={(node) => {
          addNode(node);
          navigate(`${workspacePath}/nodes/${getNodeSlug(node)}`);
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
