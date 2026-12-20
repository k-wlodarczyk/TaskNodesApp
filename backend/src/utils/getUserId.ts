import type { Request } from "express";
import { AppError } from "./AppError";

export function getUserId(req: Request): string {
  if (!req.userId) {
    throw new AppError("Unauthorized", 401);
  }

  return req.userId;
}
