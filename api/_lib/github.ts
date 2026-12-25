export interface GithubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  path: string;
}

export function getGithubConfig(): GithubConfig {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("Missing GITHUB_TOKEN environment variable.");
  }

  // Vercel automatically provides VERCEL_GIT_REPO_* for the connected project.
  // Explicit GITHUB_* vars act as overrides (useful for local `vercel dev`).
  const owner = process.env.GITHUB_OWNER || process.env.VERCEL_GIT_REPO_OWNER || "VictorZhayon";
  const repo = process.env.GITHUB_REPO || process.env.VERCEL_GIT_REPO_SLUG || "zhayon-io";
  const branch = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";
  const path = process.env.GITHUB_CONTENT_PATH || "src/content/portfolio.json";

  return { token, owner, repo, branch, path };
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "zhayon-io-admin-cms",
  };
}

export async function fetchPortfolioFromGithub(): Promise<{
  content: unknown;
  sha: string;
  meta: { owner: string; repo: string; branch: string; path: string };
}> {
  const cfg = getGithubConfig();
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, { headers: githubHeaders(cfg.token) });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`GitHub GET failed (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as { content?: string; sha?: string; encoding?: string };
  if (!data.content || !data.sha) {
    throw new Error("GitHub response did not contain file content or SHA.");
  }

  const decoded = Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf8");
  const parsed = JSON.parse(decoded) as unknown;

  return {
    content: parsed,
    sha: data.sha,
    meta: {
      owner: cfg.owner,
      repo: cfg.repo,
      branch: cfg.branch,
      path: cfg.path,
    },
  };
}

export class GithubConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GithubConflictError";
  }
}

export async function commitPortfolioToGithub(params: {
  content: unknown;
  sha: string;
  message: string;
}): Promise<{
  sha: string;
  commit: { sha: string; url: string; message: string };
}> {
  const cfg = getGithubConfig();
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

  const formatted = JSON.stringify(params.content, null, 2) + "\n";
  const encoded = Buffer.from(formatted, "utf8").toString("base64");

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      ...githubHeaders(cfg.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: params.message,
      content: encoded,
      sha: params.sha,
      branch: cfg.branch,
    }),
  });

  if (res.status === 409) {
    throw new GithubConflictError(
      "The file was updated on GitHub since you opened it. Reload the latest version before saving."
    );
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`GitHub PUT failed (${res.status}): ${errText || res.statusText}`);
  }

  const result = (await res.json()) as {
    content?: { sha?: string };
    commit?: { sha?: string; html_url?: string; message?: string };
  };

  return {
    sha: result.content?.sha || "",
    commit: {
      sha: result.commit?.sha || "",
      url: result.commit?.html_url || "",
      message: result.commit?.message || params.message,
    },
  };
}
