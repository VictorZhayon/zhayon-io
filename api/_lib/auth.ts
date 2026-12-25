import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { IncomingMessage } from "node:http";
import { isSecureRequest, parseCookies } from "./http.js";

const SESSION_COOKIE_NAME = "zhayon_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

// Best-effort in-memory rate limit per warm serverless instance
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;
const attemptStore = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "Missing or weak SESSION_SECRET environment variable (minimum 16 characters required)."
    );
  }
  return secret;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new Error("Missing ADMIN_PASSWORD environment variable.");
  }
  // Compare fixed-length SHA-256 digests so length differences don't leak timing info
  const a = sha256(input);
  const b = sha256(expected);
  return timingSafeEqual(a, b);
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = attemptStore.get(ip);

  if (!entry || now >= entry.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = attemptStore.get(ip);
  if (!entry || now >= entry.resetAt) {
    attemptStore.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  attemptStore.delete(ip);
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createSessionCookie(req: IncomingMessage): string {
  const secret = getSessionSecret();
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    nonce: randomBytes(12).toString("base64url"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  const token = `${payloadB64}.${sig}`;

  const secureFlag = isSecureRequest(req) ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearSessionCookie(req: IncomingMessage): string {
  const secureFlag = isSecureRequest(req) ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secureFlag}`;
}

export function isAuthenticated(req: IncomingMessage): boolean {
  let secret: string;
  try {
    secret = getSessionSecret();
  } catch {
    return false;
  }

  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return false;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64, secret);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      exp?: number;
    };
    const now = Math.floor(Date.now() / 1000);
    return typeof decoded.exp === "number" && decoded.exp > now;
  } catch {
    return false;
  }
}

export function getAuthConfigStatus(): {
  hasAdminPassword: boolean;
  hasSessionSecret: boolean;
  hasGithubToken: boolean;
} {
  return {
    hasAdminPassword: Boolean(process.env.ADMIN_PASSWORD),
    hasSessionSecret: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16),
    hasGithubToken: Boolean(process.env.GITHUB_TOKEN),
  };
}
