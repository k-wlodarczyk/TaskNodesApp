import { exportJWK, generateKeyPair, SignJWT } from "jose";

export const TEST_SUPABASE_URL = "http://supabase.test";
const ISSUER = `${TEST_SUPABASE_URL}/auth/v1`;
const KEY_ID = "test-key";

type KeyPair = Awaited<ReturnType<typeof generateKeyPair>>;
type SigningKey = Parameters<SignJWT["sign"]>[0];

let keysPromise: Promise<KeyPair> | null = null;

function getTestKeys() {
  keysPromise ??= generateKeyPair("ES256", { extractable: true });
  return keysPromise;
}

export async function getTestJwks() {
  const { publicKey } = await getTestKeys();
  const jwk = await exportJWK(publicKey);

  return { keys: [{ ...jwk, alg: "ES256", kid: KEY_ID, use: "sig" }] };
}

type TokenOptions = {
  issuer?: string;
  audience?: string;
  expiresAt?: number | string;
  signingKey?: SigningKey;
};

export async function signToken(userId: string, options: TokenOptions = {}) {
  const { privateKey } = await getTestKeys();

  return new SignJWT({ role: "authenticated" })
    .setProtectedHeader({ alg: "ES256", kid: KEY_ID })
    .setSubject(userId)
    .setIssuer(options.issuer ?? ISSUER)
    .setAudience(options.audience ?? "authenticated")
    .setIssuedAt()
    .setExpirationTime(options.expiresAt ?? "1h")
    .sign(options.signingKey ?? privateKey);
}

export async function authHeader(userId: string) {
  return { Authorization: `Bearer ${await signToken(userId)}` };
}
