import {
  Button,
  Collection,
  Tree,
  TreeItem,
  TreeItemContent,
  type Selection,
} from "react-aria-components";
import styles from "./Sidebar.module.scss";
import { ChevronRight, Plus } from "lucide-react";
import { useMemo } from "react";
import type { TaskNode } from "../../types/node";
import { buildNodeTree, type NodeTreeItem } from "../../utils/buildNodeTree";

function renderNode(node: NodeTreeItem) {
  return (
    <TreeItem id={node._id} textValue={node.name} className={styles.item}>
      <TreeItemContent>
        {({ hasChildItems }) => (
          <div className={styles.itemContent}>
            {hasChildItems ? (
              <Button slot="chevron" className={styles.chevron}>
                <ChevronRight size={16} />
              </Button>
            ) : (
              <span className={styles.chevronSpacer} />
            )}
            <span className={styles.label}>{node.name}</span>
          </div>
        )}
      </TreeItemContent>
      <Collection items={node.children}>{renderNode}</Collection>
    </TreeItem>
  );
}

type SidebarProps = {
  nodes: TaskNode[];
  isLoading: boolean;
  error: string | null;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
};

export default function Sidebar({
  nodes,
  isLoading,
  error,
  selectedNodeId,
  onSelectNode,
}: SidebarProps) {
  const tree = useMemo(() => buildNodeTree(nodes), [nodes]);

  function handleSelectionChange(keys: Selection) {
    if (keys === "all") return;

    const [nodeId] = keys;
    if (nodeId !== undefined) {
      onSelectNode(String(nodeId));
    }
  }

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
        <Tree
          className={styles.tree}
          aria-label="Nodes"
          selectionMode="single"
          items={tree}
          disallowEmptySelection
          selectedKeys={selectedNodeId ? [selectedNodeId] : []}
          onSelectionChange={handleSelectionChange}
        >
          {renderNode}
        </Tree>
      )}
    </aside>
  );
}
