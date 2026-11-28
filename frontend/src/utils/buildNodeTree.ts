import type { TaskNode } from "../types/node";

export type NodeTreeItem = TaskNode & {
  children: NodeTreeItem[];
};

function sortByOrder(items: NodeTreeItem[]) {
  items.sort((a, b) => a.order - b.order);

  for (const item of items) {
    sortByOrder(item.children);
  }
}

export function buildNodeTree(nodes: TaskNode[]): NodeTreeItem[] {
  const treeItemsById = new Map<string, NodeTreeItem>();

  for (const node of nodes) {
    treeItemsById.set(node._id, { ...node, children: [] });
  }

  const roots: NodeTreeItem[] = [];

  for (const treeItem of treeItemsById.values()) {
    const parent = treeItem.parentId
      ? treeItemsById.get(treeItem.parentId)
      : undefined;

    if (parent) {
      parent.children.push(treeItem);
    } else {
      roots.push(treeItem);
    }
  }

  sortByOrder(roots);
  return roots;
}
