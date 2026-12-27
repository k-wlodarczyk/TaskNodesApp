import {
  Navigate,
  Route,
  Routes,
  useHref,
  useMatch,
  useNavigate,
} from "react-router";
import { RouterProvider } from "react-aria-components";
import FirstWorkspacePage from "./components/FirstWorkspacePage/FirstWorkspacePage";
import Header from "./components/Header/Header";
import WorkspaceRoute from "./components/WorkspaceRoute/WorkspaceRoute";
import WorkspaceSwitcher from "./components/WorkspaceSwitcher/WorkspaceSwitcher";
import { useWorkspaces } from "./hooks/useWorkspaces";
import type { Workspace } from "./types/workspace";
import { pickInitialWorkspace } from "./utils/lastWorkspace";
import { findWorkspaceBySlug, getWorkspacePath } from "./utils/workspaceSlug";
import styles from "./App.module.scss";

function App() {
  const { workspaces, isLoading, error, addWorkspace, updateWorkspace } =
    useWorkspaces();
  const navigate = useNavigate();
  const urlSlug = useMatch("/w/:workspaceSlug/*")?.params.workspaceSlug;
  const currentWorkspace = urlSlug
    ? findWorkspaceBySlug(workspaces, urlSlug)
    : undefined;

  function handleWorkspaceCreated(workspace: Workspace) {
    addWorkspace(workspace);
    navigate(getWorkspacePath(workspace));
  }

  function renderContent() {
    if (isLoading) return <p className={styles.message}>Loading...</p>;
    if (error) {
      return (
        <p role="alert" className={styles.message}>
          {error}
        </p>
      );
    }

    const initialWorkspace = pickInitialWorkspace(workspaces);

    if (!initialWorkspace) {
      return <FirstWorkspacePage onCreated={handleWorkspaceCreated} />;
    }

    return (
      <Routes>
        <Route
          path="/w/:workspaceSlug/*"
          element={
            <WorkspaceRoute
              workspace={currentWorkspace}
              onWorkspaceUpdated={updateWorkspace}
            />
          }
        />
        <Route
          path="*"
          element={<Navigate to={getWorkspacePath(initialWorkspace)} replace />}
        />
      </Routes>
    );
  }

  return (
    <RouterProvider navigate={navigate} useHref={useHref}>
      <div className={styles.shell}>
        <Header>
          {workspaces.length > 0 && (
            <WorkspaceSwitcher
              workspaces={workspaces}
              current={currentWorkspace}
              onSelect={(workspace) => navigate(getWorkspacePath(workspace))}
              onCreated={handleWorkspaceCreated}
            />
          )}
        </Header>
        {renderContent()}
      </div>
    </RouterProvider>
  );
}

export default App;
