import Header from "./components/Header/Header";
import styles from "./App.module.scss";
import Sidebar from "./components/Sidebar/Sidebar";
import Board from "./components/Board/Board";
import { useState } from "react";
import { useNodes } from "./hooks/useNodes";

function App() {
  const { nodes, isLoading, error } = useNodes();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode =
    nodes.find((node) => node._id === selectedNodeId) ?? null;
  return (
    <div className={styles.shell}>
      <Header />
      <div className={styles.workspace}>
        <Sidebar
          nodes={nodes}
          isLoading={isLoading}
          error={error}
          selectedNodeId={selectedNodeId}
          onSelectNode={setSelectedNodeId}
        />
        <Board nodes={nodes} selectedNode={selectedNode} />
      </div>
    </div>
  );
}

export default App;
