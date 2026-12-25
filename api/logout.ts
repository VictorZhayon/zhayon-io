import type { ServerResponse } from "node:http";
import { clearSessionCookie } from "./_lib/auth.js";
import { type ApiRequest, isSameOrigin, sendJson } from "./_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  if (!isSameOrigin(req)) {
    sendJson(res, 403, { error: "Invalid request origin." });
    return;
  }

  sendJson(res, 200, { authenticated: false }, { "Set-Cookie": clearSessionCookie(req) });
}
