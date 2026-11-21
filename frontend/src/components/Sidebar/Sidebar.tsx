import { Button } from "react-aria-components";
import styles from "./Sidebar.module.scss";
import { Plus } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.title}>Nodes</h2>
        <Button className={styles.iconBtn} aria-label="Add node">
          <Plus size={16} />
        </Button>
      </div>
      <p className={styles.placeholder}>Tree view...</p>
    </aside>
  );
}
