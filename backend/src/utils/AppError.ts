export class AppError extends Error {
  statusCode: number;
  status: "fail" | "error";

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.status = statusCode < 500 ? "fail" : "error";
  }
}
