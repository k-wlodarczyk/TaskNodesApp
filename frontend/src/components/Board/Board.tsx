import { Button, Input, SearchField } from "react-aria-components";
import styles from "./Board.module.scss";
import { Plus, Search } from "lucide-react";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "../../types/task";

export default function Board() {
  return (
    <main className={styles.board}>
      <div className={styles.toolbar}>
        <SearchField aria-label="Search tasks" className={styles.search}>
          <Search size={16} className={styles.searchIcon} />
          <Input placeholder="Search tasks..." className={styles.searchInput} />
        </SearchField>

        <Button className={styles.primaryBtn}>
          <Plus size={16} />
          Create task
        </Button>
      </div>

      <div className={styles.columns}>
        {TASK_STATUSES.map((status) => (
          <section key={status} className={styles.column}>
            <h3 className={styles.columnTitle}>{TASK_STATUS_LABELS[status]}</h3>
          </section>
        ))}
      </div>
    </main>
  );
}
