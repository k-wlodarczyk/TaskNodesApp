import mongoose from "mongoose";
import { AppError } from "../utils/AppError";
import { ErrorRequestHandler } from "express";
import { isDuplicateKeyError } from "../utils/mongoErrors";

function isBodyParserError(err: unknown): err is { type: string } {
  return (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    typeof (err as { type: unknown }).type === "string" &&
    (err as { type: string }).type.startsWith("entity.")
  );
}

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }

  if (isBodyParserError(err)) {
    if (err.type === "entity.too.large") {
      return new AppError("Request body is too large", 413);
    }
    return new AppError("Invalid JSON in request body", 400);
  }

  if (err instanceof mongoose.Error.CastError) {
    return new AppError("Invalid id", 400);
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return new AppError(messages.join(", "), 400);
  }

  if (isDuplicateKeyError(err)) {
    return new AppError("Resource with this value already exists", 409);
  }

  return new AppError("Something went wrong", 500);
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const appError = toAppError(err);

  if (appError.statusCode >= 500) {
    console.error(err);
  }

  res.status(appError.statusCode).json({
    status: appError.status,
    message: appError.message,
  });
};
