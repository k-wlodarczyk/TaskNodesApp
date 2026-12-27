import { Navigate, useParams } from "react-router";
import type { Workspace } from "../../types/workspace";
import { getWorkspacePath, getWorkspaceSlug } from "../../utils/workspaceSlug";
import WorkspaceNotFound from "../WorkspaceNotFound/WorkspaceNotFound";
import WorkspacePage from "../WorkspacePage/WorkspacePage";

type WorkspaceRouteProps = {
  workspace: Workspace | undefined;
  onWorkspaceUpdated: (workspace: Workspace) => void;
};

export default function WorkspaceRoute({
  workspace,
  onWorkspaceUpdated,
}: WorkspaceRouteProps) {
  const { workspaceSlug, "*": rest } = useParams();

  if (!workspace) return <WorkspaceNotFound />;

  // The name in the URL can be outdated, for example after a rename.
  const isOutdated = workspaceSlug !== getWorkspaceSlug(workspace);
  const currentPath = `${getWorkspacePath(workspace)}${rest ? `/${rest}` : ""}`;

  return (
    <>
      {isOutdated && <Navigate to={currentPath} replace />}
      <WorkspacePage
        key={workspace._id}
        workspace={workspace}
        onWorkspaceUpdated={onWorkspaceUpdated}
      />
    </>
  );
}
