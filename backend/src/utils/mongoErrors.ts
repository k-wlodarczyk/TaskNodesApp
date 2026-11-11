import { AppError } from "./AppError";

export function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    err.code === 11000
  );
}

export async function withDuplicateMessage<T>(
  promise: Promise<T>,
  message: string,
): Promise<T> {
  try {
    return await promise;
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError(message, 409);
    }
    throw err;
  }
}
