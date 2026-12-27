export type WorkspaceRole = "owner";

export type Workspace = {
  _id: string;
  shortId: string;
  name: string;
  role: WorkspaceRole | null;
};
