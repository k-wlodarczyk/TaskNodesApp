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
import { ChevronRight, Plus, Settings, X } from "lucide-react";
import { useMemo, useState } from "react";
import NodeDialog from "../NodeDialog/NodeDialog";
import type { NodeFormTarget } from "../NodeForm/NodeForm";
import type { TaskNode } from "../../types/node";
import { buildNodeTree, type NodeTreeItem } from "../../utils/buildNodeTree";

type SidebarProps = {
  workspaceId: string;
  nodes: TaskNode[];
  isLoading: boolean;
  error: string | null;
  selectedNodeId: string | null;
  isDisabled?: boolean;
  expandedKeys: Set<Key>;
  onExpandedChange: (keys: Set<Key>) => void;
  onClose?: () => void;
  onSelectNode: (nodeId: string) => void;
  onNodeCreated: (node: TaskNode) => void;
  onNodeUpdated: (node: TaskNode) => void;
};

export default function Sidebar({
  workspaceId,
  nodes,
  isLoading,
  error,
  selectedNodeId,
  isDisabled = false,
  expandedKeys,
  onExpandedChange,
  onClose,
  onSelectNode,
  onNodeCreated,
  onNodeUpdated,
}: SidebarProps) {
  const tree = useMemo(() => buildNodeTree(nodes), [nodes]);

  const [dialogTarget, setDialogTarget] = useState<NodeFormTarget | null>(null);

  function handleNodeSaved(node: TaskNode) {
    if (dialogTarget?.mode === "create") {
      onExpandedChange(new Set([...expandedKeys, ...node.ancestors]));
      onNodeCreated(node);
    } else {
      onNodeUpdated(node);
    }
    setDialogTarget(null);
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

              <Button
                className={styles.rowAction}
                aria-label={`Edit ${node.name}`}
                onPress={() => setDialogTarget({ mode: "edit", node })}
              >
                <Settings size={14} aria-hidden />
              </Button>
              {node.depth < MAX_NODE_LEVELS - 1 && (
                <Button
                  className={styles.rowAction}
                  aria-label={`Add node inside ${node.name}`}
                  onPress={() =>
                    setDialogTarget({ mode: "create", workspaceId, parent: node })
                  }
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
    <aside className={styles.sidebar} inert={isDisabled}>
      <div className={styles.header}>
        <h2 className={styles.title}>Nodes</h2>
        <Button
          className={styles.addRootNodeBtn}
          onPress={() => setDialogTarget({ mode: "create", workspaceId, parent: null })}
        >
          <Plus size={16} aria-hidden />
          Root node
        </Button>
        {onClose && (
          <Button
            className={styles.closeBtn}
            aria-label="Close nodes"
            onPress={onClose}
          >
            <X size={18} aria-hidden />
          </Button>
        )}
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
          onExpandedChange={onExpandedChange}
        >
          {renderNode}
        </Tree>
      )}

      <NodeDialog
        target={dialogTarget}
        onClose={() => setDialogTarget(null)}
        onSaved={handleNodeSaved}
      />
    </aside>
  );
}
