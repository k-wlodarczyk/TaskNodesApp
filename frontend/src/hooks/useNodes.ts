import { useEffect, useState } from "react";
import { getNodes } from "../api";
import type { TaskNode } from "../types/node";

export function useNodes(workspaceId: string) {
  const [nodes, setNodes] = useState<TaskNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    getNodes(workspaceId)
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
  }, [workspaceId]);

  function addNode(node: TaskNode) {
    setNodes((prev) => [...prev, node]);
  }

  function updateNode(node: TaskNode) {
    setNodes((prev) => prev.map((n) => (n._id === node._id ? node : n)));
  }

  return { nodes, isLoading, error, addNode, updateNode };
}
