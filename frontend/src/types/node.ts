export type TaskNode = {
  _id: string;
  shortId: string;
  name: string;
  workspaceId: string;
  parentId: string | null;
  ancestors: string[];
  depth: number;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateNodeInput = {
  name: string;
  parentId?: string | null;
};
