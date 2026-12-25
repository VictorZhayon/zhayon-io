import type { ServerResponse } from "node:http";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionCookie,
  recordFailedLogin,
  verifyPassword,
} from "./_lib/auth.js";
import { type ApiRequest, getClientIp, isSameOrigin, readJsonBody, sendJson } from "./_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  if (!isSameOrigin(req)) {
    sendJson(res, 403, { error: "Invalid request origin." });
    return;
  }

  const ip = getClientIp(req);
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    sendJson(
      res,
      429,
      { error: `Too many failed attempts. Try again in ${rate.retryAfterSec}s.` },
      { "Retry-After": String(rate.retryAfterSec) }
    );
    return;
  }

  try {
    const body = await readJsonBody<{ password?: unknown }>(req, 4096);
    const password = typeof body.password === "string" ? body.password : "";

    if (!password) {
      sendJson(res, 400, { error: "Passcode is required." });
      return;
    }

    const ok = verifyPassword(password);
    if (!ok) {
      recordFailedLogin(ip);
      // Small constant delay slows brute-force guessing
      await new Promise((resolve) => setTimeout(resolve, 350));
      sendJson(res, 401, { error: "Incorrect passcode." });
      return;
    }

    clearFailedLogins(ip);
    const cookie = createSessionCookie(req);
    sendJson(res, 200, { authenticated: true }, { "Set-Cookie": cookie });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication failed.";
    sendJson(res, 500, { error: message });
  }
}
