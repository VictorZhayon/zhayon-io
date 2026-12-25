import type { ServerResponse } from "node:http";
import { getAuthConfigStatus, isAuthenticated } from "./_lib/auth.js";
import { type ApiRequest, sendJson } from "./_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  const config = getAuthConfigStatus();
  const configured = config.hasAdminPassword && config.hasSessionSecret && config.hasGithubToken;

  sendJson(res, 200, {
    authenticated: configured ? isAuthenticated(req) : false,
    configured,
    missing: [
      !config.hasAdminPassword ? "ADMIN_PASSWORD" : null,
      !config.hasSessionSecret ? "SESSION_SECRET" : null,
      !config.hasGithubToken ? "GITHUB_TOKEN" : null,
    ].filter(Boolean),
  });
}
