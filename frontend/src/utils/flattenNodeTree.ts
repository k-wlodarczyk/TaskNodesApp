import type { TaskNode } from "../types/node";
import { buildNodeTree, type NodeTreeItem } from "./buildNodeTree";

function flattenItems(items: NodeTreeItem[]): TaskNode[] {
  return items.flatMap(({ children, ...node }) => [
    node,
    ...flattenItems(children),
  ]);
}

export function flattenNodeTree(nodes: TaskNode[]): TaskNode[] {
  return flattenItems(buildNodeTree(nodes));
}
