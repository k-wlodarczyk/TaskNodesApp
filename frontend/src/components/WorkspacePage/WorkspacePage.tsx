import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useMatch, useNavigate } from "react-router";
import type { Key } from "react-aria-components";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useNodes } from "../../hooks/useNodes";
import type { TaskNode } from "../../types/node";
import type { Workspace } from "../../types/workspace";
import { saveLastWorkspaceId } from "../../utils/lastWorkspace";
import {
  findNodeBySlug,
  getNodeSlug,
  getWorkspacePath,
} from "../../utils/workspaceSlug";
import Board from "../Board/Board";
import NodesDrawer from "../NodesDrawer/NodesDrawer";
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
  const isMobile = useIsMobile();
  const [isNodesOpen, setIsNodesOpen] = useState(false);
  // Kept here, because the drawer unmounts the sidebar when it closes.
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(new Set());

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

  function openNode(node: TaskNode) {
    setIsNodesOpen(false);
    navigate(`${workspacePath}/nodes/${getNodeSlug(node)}`);
  }

  const sidebar = (
    <Sidebar
      workspaceId={workspace._id}
      nodes={nodes}
      isLoading={isLoading}
      error={error}
      selectedNodeId={selectedNodeId}
      isDisabled={isSettingsOpen}
      expandedKeys={expandedKeys}
      onExpandedChange={setExpandedKeys}
      onClose={isMobile ? () => setIsNodesOpen(false) : undefined}
      onSelectNode={(nodeId) => {
        const node = nodes.find((n) => n._id === nodeId);
        if (node) openNode(node);
      }}
      onNodeCreated={(node) => {
        addNode(node);
        openNode(node);
      }}
      onNodeUpdated={updateNode}
    />
  );

  const board = (
    <Board
      nodes={nodes}
      onOpenNodes={isMobile ? () => setIsNodesOpen(true) : undefined}
    />
  );

  return (
    <div className={styles.workspace}>
      {isNodeSlugOutdated && <Navigate to={freshNodePath} replace />}
      {isMobile ? (
        <NodesDrawer isOpen={isNodesOpen} onOpenChange={setIsNodesOpen}>
          {sidebar}
        </NodesDrawer>
      ) : (
        sidebar
      )}
      <Routes>
        <Route index element={board} />
        <Route path="nodes/:nodeId" element={board}>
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
