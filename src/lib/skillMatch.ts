import { Project } from "@/constants/data";

/**
 * Smart keyword map linking Skills & Toolkit labels to Featured Project metadata.
 */
const SKILL_KEYWORDS: Record<string, string[]> = {
  python: ["python", "fastapi", "streamlit"],
  typescript: ["typescript", "next.js", "react"],
  javascript: ["javascript", "vanilla js", "next.js", "react"],
  sql: ["sqlite", "supabase"],
  "html/css": ["tailwind", "html", "css"],
  "llm engineering": ["gemini", "claude", "vercel ai", "ai"],
  "rag systems": ["rag", "faiss", "vector"],
  "openai & gemini apis": ["gemini"],
  "anthropic api": ["claude", "anthropic"],
  "prompt engineering": ["gemini", "claude", "ai"],
  fastapi: ["fastapi"],
  sqlite: ["sqlite"],
  supabase: ["supabase"],
  "system design & rest apis": ["fastapi", "server-sent events", "openapi", "api"],
  "technical writing": ["documentation", "docs", "mintlify"],
  "docs-as-code (mintlify & mdx)": ["mintlify", "mdx", "docs-as-code"],
};

export function doesSkillMatchProject(skill: string, project: Project): boolean {
  const normalized = skill.toLowerCase().trim();
  const haystack = [
    project.title,
    project.category || "",
    project.description,
    ...project.tech,
  ]
    .join(" ")
    .toLowerCase();

  const keywords = SKILL_KEYWORDS[normalized];
  if (keywords) {
    return keywords.some((kw) => haystack.includes(kw));
  }

  return haystack.includes(normalized);
}
