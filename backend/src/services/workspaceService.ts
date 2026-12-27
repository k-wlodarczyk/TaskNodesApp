import { Workspace } from "../models/workspaceModel";
import type { Types } from "mongoose";
import {
  isWorkspaceRole,
  WORKSPACE_ROLES,
  type WorkspaceRole,
} from "../domain/workspaceRole";
import { AppError } from "../utils/AppError";

type WorkspaceWithMember = {
  _id: unknown;
  shortId: string;
  name: string;
  members: { role: string }[];
};

function memberProjection(userId: string) {
  return { shortId: 1, name: 1, members: { $elemMatch: { userId } } };
}

function toWorkspaceView(workspace: WorkspaceWithMember) {
  const role = workspace.members[0]?.role;

  return {
    _id: workspace._id,
    shortId: workspace.shortId,
    name: workspace.name,
    role: isWorkspaceRole(role) ? role : null,
  };
}

export async function getWorkspacesForUser(userId: string) {
  const workspaces = await Workspace.find(
    { "members.userId": userId },
    memberProjection(userId),
  )
    .sort({ createdAt: 1 })
    .lean();

  return workspaces.map(toWorkspaceView);
}

async function requireUniqueName({
  name,
  userId,
  exceptId,
}: {
  name: string;
  userId: string;
  exceptId?: string;
}) {
  const duplicate = await Workspace.exists({
    name,
    members: { $elemMatch: { userId, role: "owner" } },
    ...(exceptId && { _id: { $ne: exceptId } }),
  });

  if (duplicate) {
    throw new AppError("You already have a workspace with this name", 409);
  }
}

export async function createWorkspace({
  name,
  userId,
}: {
  name: string;
  userId: string;
}) {
  await requireUniqueName({ name, userId });

  const workspace = await Workspace.create({
    name,
    members: [{ userId, role: "owner" }],
  });

  return toWorkspaceView(workspace);
}

export async function requireWorkspaceRole({
  workspaceId,
  userId,
  allowedRoles = WORKSPACE_ROLES,
  notFoundMessage = "Workspace not found",
}: {
  workspaceId: string | Types.ObjectId;
  userId: string;
  allowedRoles?: readonly WorkspaceRole[];
  notFoundMessage?: string;
}) {
  const workspace = await Workspace.findOne(
    { _id: workspaceId, "members.userId": userId },
    memberProjection(userId),
  ).lean();

  if (!workspace) {
    throw new AppError(notFoundMessage, 404);
  }

  const view = toWorkspaceView(workspace);

  if (!view.role || !allowedRoles.includes(view.role)) {
    throw new AppError("You do not have permission to do this", 403);
  }

  return view;
}

export async function renameWorkspace({
  workspaceId,
  userId,
  name,
}: {
  workspaceId: string;
  userId: string;
  name: string;
}) {
  await requireWorkspaceRole({ workspaceId, userId, allowedRoles: ["owner"] });
  await requireUniqueName({ name, userId, exceptId: workspaceId });

  const workspace = await Workspace.findByIdAndUpdate(
    workspaceId,
    { name },
    {
      returnDocument: "after",
      runValidators: true,
      projection: memberProjection(userId),
    },
  ).lean();

  if (!workspace) {
    throw new AppError("Workspace not found", 404);
  }

  return toWorkspaceView(workspace);
}
