import type { TaskNode } from "../types/node";

export function getNodePath(
  nodeId: string,
  fromNodeId: string,
  nodesById: Map<string, TaskNode>,
): string[] {
  const node = nodesById.get(nodeId);
  if (!node) return [];

  const ids = [...node.ancestors, node._id];
  const startIndex = ids.indexOf(fromNodeId);

  return ids
    .slice(startIndex + 1)
    .map((id) => nodesById.get(id)?.name)
    .filter((name) => name !== undefined);
}
