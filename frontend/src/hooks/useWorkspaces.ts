import { useEffect, useState } from "react";
import { getWorkspaces } from "../api";
import type { Workspace } from "../types/workspace";

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    getWorkspaces()
      .then((data) => {
        if (!ignore) setWorkspaces(data);
      })
      .catch((err: unknown) => {
        console.error("Failed to load workspaces:", err);
        if (!ignore) {
          setError("Could not load workspaces. Please try again later.");
        }
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  function addWorkspace(workspace: Workspace) {
    setWorkspaces((prev) => [...prev, workspace]);
  }

  function updateWorkspace(workspace: Workspace) {
    setWorkspaces((prev) =>
      prev.map((w) => (w._id === workspace._id ? workspace : w)),
    );
  }

  return { workspaces, isLoading, error, addWorkspace, updateWorkspace };
}
