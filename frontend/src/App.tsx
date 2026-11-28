import Header from "./components/Header/Header";
import styles from "./App.module.scss";
import Sidebar from "./components/Sidebar/Sidebar";
import Board from "./components/Board/Board";
import { useState } from "react";

function App() {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  return (
    <div className={styles.shell}>
      <Header />
      <div className={styles.workspace}>
        <Sidebar
          selectedNodeId={selectedNodeId}
          onSelectNode={setSelectedNodeId}
        />
        <Board selectedNodeId={selectedNodeId} />
      </div>
    </div>
  );
}

export default App;
