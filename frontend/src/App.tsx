import Header from "./components/Header/Header";
import styles from "./App.module.scss";
import Sidebar from "./components/Sidebar/Sidebar";
import Board from "./components/Board/Board";

function App() {
  return (
    <div className={styles.shell}>
      <Header />
      <div className={styles.workspace}>
        <Sidebar />
        <Board />
      </div>
    </div>
  );
}

export default App;
