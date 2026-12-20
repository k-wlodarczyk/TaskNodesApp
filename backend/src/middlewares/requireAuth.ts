import type { RequestHandler } from "express";
import {
  createLocalJWKSet,
  createRemoteJWKSet,
  jwtVerify,
  type JWTVerifyGetKey,
} from "jose";
import { AppError } from "../utils/AppError";

const AUDIENCE = "authenticated";

type AuthConfig = {
  issuer: string;
  getKey: JWTVerifyGetKey;
};

let config: AuthConfig | null = null;

function getAuthConfig(): AuthConfig {
  if (config) return config;

  const supabaseUrl = process.env.SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error("SUPABASE_URL is not defined");
  }

  const issuer = `${new URL(supabaseUrl).origin}/auth/v1`;
  const localJwks = process.env.AUTH_PUBLIC_JWKS;

  if (localJwks && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_PUBLIC_JWKS must not be used in production");
  }

  const getKey = localJwks
    ? createLocalJWKSet(JSON.parse(localJwks))
    : createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));

  config = { issuer, getKey };
  return config;
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token = req.header("authorization")?.match(/^Bearer (.+)$/)?.[1];

  if (!token) {
    throw new AppError("Missing access token", 401);
  }

  const { issuer, getKey } = getAuthConfig();

  try {
    const { payload } = await jwtVerify(token, getKey, {
      issuer,
      audience: AUDIENCE,
      algorithms: ["ES256", "RS256"],
    });

    if (typeof payload.sub !== "string" || !payload.sub) {
      throw new Error("Token has no subject");
    }

    req.userId = payload.sub;
  } catch {
    throw new AppError("Invalid or expired access token", 401);
  }

  next();
};
