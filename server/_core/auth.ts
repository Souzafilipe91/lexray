import { SignJWT, jwtVerify } from "jose";
import { ENV } from "./env";
import { ONE_YEAR_MS } from "../../shared/const";

export type SessionPayload = {
  userId: number;
  openId: string;
  name: string;
};

function getSecretKey() {
  const secret = ENV.cookieSecret;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  const expirationSeconds = Math.floor((Date.now() + ONE_YEAR_MS) / 1000);
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(expirationSeconds)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    const { userId, openId, name } = payload as Record<string, unknown>;
    if (typeof userId !== "number" || typeof openId !== "string" || typeof name !== "string") {
      return null;
    }
    return { userId, openId, name };
  } catch {
    return null;
  }
}
