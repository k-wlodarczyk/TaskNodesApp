import {
  Button,
  Collection,
  Tree,
  TreeItem,
  TreeItemContent,
  type Key,
  type Selection,
} from "react-aria-components";
import { MAX_NODE_LEVELS } from "../../config/nodes";
import styles from "./Sidebar.module.scss";
import { ChevronRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import NodeDialog from "../NodeDialog/NodeDialog";
import type { TaskNode } from "../../types/node";
import { buildNodeTree, type NodeTreeItem } from "../../utils/buildNodeTree";

type SidebarProps = {
  nodes: TaskNode[];
  isLoading: boolean;
  error: string | null;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onNodeCreated: (node: TaskNode) => void;
};

export default function Sidebar({
  nodes,
  isLoading,
  error,
  selectedNodeId,
  onSelectNode,
  onNodeCreated,
}: SidebarProps) {
  const tree = useMemo(() => buildNodeTree(nodes), [nodes]);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(new Set());
  const [createParent, setCreateParent] = useState<TaskNode | null>(null);

  function openCreateDialog(parent: TaskNode | null) {
    setCreateParent(parent);
    setIsCreateOpen(true);
  }

  function handleNodeCreated(node: TaskNode) {
    setIsCreateOpen(false);
    setExpandedKeys((prev) => new Set([...prev, ...node.ancestors]));
    onNodeCreated(node);
  }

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
              {node.depth < MAX_NODE_LEVELS - 1 && (
                <Button
                  className={styles.rowAction}
                  aria-label={`Add node inside ${node.name}`}
                  onPress={() => openCreateDialog(node)}
                >
                  <Plus size={14} aria-hidden />
                </Button>
              )}
            </div>
          )}
        </TreeItemContent>
        <Collection items={node.children}>{renderNode}</Collection>
      </TreeItem>
    );
  }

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
        <Button
          className={styles.addRootNodeBtn}
          onPress={() => openCreateDialog(null)}
        >
          <Plus size={16} aria-hidden />
          Root node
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
          expandedKeys={expandedKeys}
          onExpandedChange={setExpandedKeys}
        >
          {renderNode}
        </Tree>
      )}

      <NodeDialog
        parent={createParent}
        isOpen={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreated={handleNodeCreated}
      />
    </aside>
  );
}
