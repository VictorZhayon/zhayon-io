import type { ServerResponse } from "node:http";
import { isAuthenticated } from "./_lib/auth.js";
import {
  commitPortfolioToGithub,
  fetchPortfolioFromGithub,
  GithubConflictError,
} from "./_lib/github.js";
import { type ApiRequest, isSameOrigin, readJsonBody, sendJson } from "./_lib/http.js";
import { validatePortfolioContent } from "./_lib/validate.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (!isAuthenticated(req)) {
    sendJson(res, 401, { error: "Unauthorized. Please sign in." });
    return;
  }

  if (req.method === "GET") {
    try {
      const result = await fetchPortfolioFromGithub();
      sendJson(res, 200, result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch content from GitHub.";
      sendJson(res, 502, { error: message });
    }
    return;
  }

  if (req.method === "PUT") {
    if (!isSameOrigin(req)) {
      sendJson(res, 403, { error: "Invalid request origin." });
      return;
    }

    try {
      const body = await readJsonBody<{
        content?: unknown;
        sha?: unknown;
        message?: unknown;
      }>(req, 2 * 1024 * 1024);

      if (typeof body.sha !== "string" || !body.sha.trim()) {
        sendJson(res, 400, { error: "Missing current file SHA. Reload before saving." });
        return;
      }

      const validation = validatePortfolioContent(body.content);
      if (!validation.valid) {
        sendJson(res, 400, { error: `Validation failed: ${validation.error}` });
        return;
      }

      const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
      const commitMessage = rawMessage || "chore(content): update portfolio via /admin";

      const result = await commitPortfolioToGithub({
        content: body.content,
        sha: body.sha.trim(),
        message: commitMessage.slice(0, 140),
      });

      sendJson(res, 200, result);
    } catch (err) {
      if (err instanceof GithubConflictError) {
        sendJson(res, 409, { error: err.message });
        return;
      }
      const message = err instanceof Error ? err.message : "Failed to commit changes to GitHub.";
      sendJson(res, 500, { error: message });
    }
    return;
  }

  sendJson(res, 405, { error: "Method not allowed." });
}
