import { generateKeyPairSync } from "node:crypto";
import type { Page } from "@playwright/test";
import { importJWK, SignJWT, type JWK } from "jose";
import { SUPABASE_URL } from "../env";

const KEY_ID = "e2e-key";
const STORAGE_KEY = `sb-${new URL(SUPABASE_URL).hostname.split(".")[0]}-auth-token`;

type TestUser = { id: string; email: string; fullName: string };

export const TEST_USER: TestUser = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "e2e@example.test",
  fullName: "E2E Tester",
};

export const OTHER_USER: TestUser = {
  id: "22222222-2222-4222-8222-222222222222",
  email: "other@example.test",
  fullName: "Other Tester",
};

function getPrivateJwk(): JWK {
  if (!process.env.E2E_AUTH_PRIVATE_JWK) {
    const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
    process.env.E2E_AUTH_PRIVATE_JWK = JSON.stringify(
      privateKey.export({ format: "jwk" }),
    );
  }

  return JSON.parse(process.env.E2E_AUTH_PRIVATE_JWK);
}

export function getPublicJwks() {
  const { kty, crv, x, y } = getPrivateJwk();

  return { keys: [{ kty, crv, x, y, alg: "ES256", kid: KEY_ID, use: "sig" }] };
}

export async function signToken(
  options: { audience?: string; user?: TestUser } = {},
) {
  const user = options.user ?? TEST_USER;
  const privateKey = await importJWK(getPrivateJwk(), "ES256");

  return new SignJWT({ role: "authenticated", email: user.email })
    .setProtectedHeader({ alg: "ES256", kid: KEY_ID })
    .setSubject(user.id)
    .setIssuer(`${SUPABASE_URL}/auth/v1`)
    .setAudience(options.audience ?? "authenticated")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(privateKey);
}

export async function signIn(
  page: Page,
  options: { user?: TestUser; accessToken?: string } = {},
) {
  const user = options.user ?? TEST_USER;
  const session = {
    access_token: options.accessToken ?? (await signToken({ user })),
    refresh_token: "e2e-refresh-token",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: {
      id: user.id,
      aud: "authenticated",
      role: "authenticated",
      email: user.email,
      app_metadata: { provider: "google" },
      user_metadata: { full_name: user.fullName },
      created_at: new Date().toISOString(),
    },
  };

  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [STORAGE_KEY, JSON.stringify(session)] as const,
  );
}