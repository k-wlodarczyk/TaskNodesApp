import {
  Navigate,
  Route,
  Routes,
  useHref,
  useMatch,
  useNavigate,
} from "react-router";
import { RouterProvider } from "react-aria-components";
import Header from "./components/Header/Header";
import Sidebar from "./components/Sidebar/Sidebar";
import Board from "./components/Board/Board";

import { useNodes } from "./hooks/useNodes";
import styles from "./App.module.scss";
import TaskPreview from "./components/TaskPreview/TaskPreview";

function App() {
  const { nodes, isLoading, error, addNode, updateNode } = useNodes();
  const navigate = useNavigate();

  const nodeMatch = useMatch("/nodes/:nodeId/*");
  const selectedNodeId = nodeMatch?.params.nodeId ?? null;

  return (
    <RouterProvider navigate={navigate} useHref={useHref}>
      <div className={styles.shell}>
        <Header />
        <div className={styles.workspace}>
          <Sidebar
            nodes={nodes}
            isLoading={isLoading}
            error={error}
            selectedNodeId={selectedNodeId}
            onSelectNode={(nodeId) => navigate(`/nodes/${nodeId}`)}
            onNodeCreated={(node) => {
              addNode(node);
              navigate(`/nodes/${node._id}`);
            }}
            onNodeUpdated={updateNode}
          />
          <Routes>
            <Route path="/" element={<Board nodes={nodes} />} />
            <Route path="/nodes/:nodeId" element={<Board nodes={nodes} />}>
              <Route path="tasks/:taskId" element={<TaskPreview />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </RouterProvider>
  );
}

export default App;
