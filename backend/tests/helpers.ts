import request from "supertest";
import app from "../src/app";
import { authHeader } from "./auth";

export async function createWorkspace(name: string, userId: string) {
  const res = await request(app)
    .post("/workspaces")
    .set(await authHeader(userId))
    .send({ name });

  return res.body.data.workspace._id as string;
}

export async function ensureWorkspace(userId: string) {
  const res = await request(app)
    .get("/workspaces")
    .set(await authHeader(userId));
  const [first] = res.body.data.workspaces;

  return first ? (first._id as string) : createWorkspace("Personal", userId);
}
