import mongoose from "mongoose";
import { AppError } from "../utils/AppError";
import { ErrorRequestHandler } from "express";
import { isDuplicateKeyError } from "../utils/mongoErrors";

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }

  if (err instanceof mongoose.Error.CastError) {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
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
