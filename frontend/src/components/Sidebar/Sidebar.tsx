import { Button } from "react-aria-components";
import styles from "./Sidebar.module.scss";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import type { TaskNode } from "../../types/node";
import { getNodes } from "../../api";

export default function Sidebar() {
  const [nodes, setNodes] = useState<TaskNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    getNodes()
      .then((data) => {
        if (!ignore) setNodes(data);
      })
      .catch((err: unknown) => {
        console.error("Failed to load nodes:", err);
        if (!ignore) setError("Could not load nodes. Please try again later.");
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.title}>Nodes</h2>
        <Button className={styles.iconBtn} aria-label="Add node">
          <Plus size={16} />
        </Button>
      </div>

      {isLoading && <p className={styles.placeholder}>Loading...</p>}
      {error && <p className={styles.placeholder}>{error}</p>}

      {!isLoading && !error && (
        <ul>
          {nodes.map((node) => (
            <li key={node._id} style={{ paddingLeft: `${node.depth + 1}rem` }}>
              {node.name}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
