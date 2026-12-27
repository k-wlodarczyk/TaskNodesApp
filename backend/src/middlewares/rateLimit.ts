import { rateLimit } from "express-rate-limit";

export function createRateLimiter({
  windowMs,
  max,
}: {
  windowMs: number;
  max: number;
}) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      status: "fail",
      message: "Too many requests, please try again later.",
    },
  });
}
