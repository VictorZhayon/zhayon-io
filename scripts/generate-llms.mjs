import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const contentPath = resolve(rootDir, "src/content/portfolio.json");
const publicDir = resolve(rootDir, "public");

const SITE_URL = (process.env.SITE_URL || "https://zhayon-io.vercel.app").replace(/\/+$/, "");

const data = JSON.parse(readFileSync(contentPath, "utf8"));
const {
  personalData,
  nowData,
  experiences,
  featuredProjects,
  articles,
  skillCategories,
  socialLinks,
} = data;

function findSocialHref(icon) {
  const match = (socialLinks || []).find((link) => link.icon === icon);
  return match ? match.href : "";
}

function formatExperienceLines(expList, headingStyle) {
  const lines = [];
  for (const exp of expList || []) {
    if (Array.isArray(exp.roles) && exp.roles.length > 0) {
      for (const role of exp.roles) {
        const typeSuffix = role.employmentType ? ` · ${role.employmentType}` : "";
        if (headingStyle === "full") {
          lines.push(`### ${role.title} — ${exp.company} (${role.period}${typeSuffix})`);
          lines.push("");
        } else {
          lines.push(`- **${role.title}** at ${exp.company} (${role.period}${typeSuffix})`);
        }
      }
    } else {
      const typeSuffix = exp.employmentType ? ` · ${exp.employmentType}` : "";
      if (headingStyle === "full") {
        lines.push(`### ${exp.title} — ${exp.company} (${exp.period}${typeSuffix})`);
        lines.push("");
      } else {
        lines.push(`- **${exp.title}** at ${exp.company} (${exp.period}${typeSuffix})`);
      }
    }
  }
  return lines;
}

function buildLlmsTxt() {
  const github = findSocialHref("github");
  const linkedin = findSocialHref("linkedin");
  const medium = findSocialHref("medium");
  const x = findSocialHref("x");

  const lines = [
    `# ${personalData.name}`,
    "",
    `> ${personalData.bioParagraphs[0] || personalData.title}`,
    "",
    `- Location: ${personalData.location}`,
    `- Email: ${personalData.email}`,
    `- Booking: ${personalData.bookingUrl}`,
    `- Portfolio: ${SITE_URL}`,
    ...(github ? [`- GitHub: ${github}`] : []),
    ...(linkedin ? [`- LinkedIn: ${linkedin}`] : []),
    ...(medium ? [`- Medium: ${medium}`] : []),
    ...(x ? [`- X: ${x}`] : []),
    "",
    "## Summary",
    "",
    `${personalData.name} (also known as ${personalData.alternateName}) — ${personalData.subTitle}. ${personalData.bioParagraphs[1] || ""}`.trim(),
    "",
    `## Current Focus (Now · Updated ${nowData.lastUpdated})`,
    "",
    ...(nowData.items || []).map(
      (item) => `- **${item.label}**: ${item.focus} — ${item.description}`
    ),
    "",
    "## Current Roles & Experience",
    "",
    ...formatExperienceLines(experiences, "short"),
    "",
    "## Selected Projects",
    "",
    ...(featuredProjects || []).map((proj) => {
      const urlPart = proj.live ? ` (${proj.live})` : "";
      const techPart = Array.isArray(proj.tech) && proj.tech.length > 0 ? ` Built with ${proj.tech.join(", ")}.` : "";
      return `- **${proj.title}**${urlPart}: ${proj.description}${techPart}`;
    }),
    "",
    "## Publications & Writing",
    "",
    ...(articles || []).map((art) => {
      const urlPart = art.url ? ` (${art.url})` : "";
      const meta = [art.publisher, art.date, art.readTime].filter(Boolean).join(" · ");
      const metaPart = meta ? ` [${meta}]` : "";
      return `- **${art.title}**${urlPart}${metaPart}: ${art.description}`;
    }),
    "",
    "## Skills & Core Toolkit",
    "",
    ...(skillCategories || []).map((cat) => `- **${cat.name}**: ${(cat.skills || []).join(", ")}`),
    "",
  ];

  return lines.join("\n");
}

function buildLlmsFullTxt() {
  const github = findSocialHref("github");
  const linkedin = findSocialHref("linkedin");
  const medium = findSocialHref("medium");
  const x = findSocialHref("x");

  const currentRoles = [];
  for (const exp of experiences || []) {
    if (Array.isArray(exp.roles) && exp.roles.length > 0) {
      for (const role of exp.roles) {
        if (/present/i.test(role.period || "")) {
          currentRoles.push(`${role.title} at ${exp.company}`);
        }
      }
    } else if (/present/i.test(exp.period || "")) {
      currentRoles.push(`${exp.title} at ${exp.company}`);
    }
  }

  const lines = [
    `# ${personalData.name} — Complete Dossier & Knowledge Manifest`,
    "",
    `> This document is auto-generated from the portfolio content source for LLMs, AI agents, search engines, and automated researchers seeking verified context about ${personalData.name} (known online as ${personalData.alternateName}).`,
    "",
    "## Identity & Professional Overview",
    "",
    `- **Full Name**: ${personalData.name}`,
    `- **Online Handle**: ${personalData.alternateName}`,
    `- **Headline**: ${personalData.subTitle}`,
    ...(currentRoles.length > 0
      ? [`- **Current Roles**: ${currentRoles.join("; ")}`]
      : []),
    `- **Location**: ${nowData.location || personalData.location}`,
    `- **Email**: ${personalData.email}`,
    `- **Direct Scheduling**: ${personalData.bookingUrl}`,
    `- **Portfolio**: ${SITE_URL}`,
    ...(github ? [`- **GitHub**: ${github}`] : []),
    ...(linkedin ? [`- **LinkedIn**: ${linkedin}`] : []),
    ...(medium ? [`- **Medium**: ${medium}`] : []),
    ...(x ? [`- **X (Twitter)**: ${x}`] : []),
    "",
    "## Bio",
    "",
    ...(personalData.bioParagraphs || []).flatMap((p) => [p, ""]),
    `## Current Focus (Now · Updated ${nowData.lastUpdated})`,
    "",
    ...(nowData.status ? [`> ${nowData.status}`, ""] : []),
    ...(nowData.items || []).map(
      (item) => `- **${item.label}**: ${item.focus} — ${item.description}`
    ),
    "",
    "## Professional Experience",
    "",
    ...formatExperienceLines(experiences, "full"),
    "## Core Technical Projects",
    "",
    ...(featuredProjects || []).flatMap((proj, idx) => {
      const headingUrl = proj.live ? ` (${proj.live})` : "";
      const block = [`### ${idx + 1}. ${proj.title}${headingUrl}`];
      if (proj.category) block.push(`- **Category**: ${proj.category}`);
      if (Array.isArray(proj.tech) && proj.tech.length > 0) {
        block.push(`- **Architecture / Stack**: ${proj.tech.join(", ")}`);
      }
      if (proj.highlight && (proj.highlight.badge || proj.highlight.note)) {
        const hl = [proj.highlight.badge, proj.highlight.note].filter(Boolean).join(" — ");
        block.push(`- **Key Highlight**: ${hl}`);
      }
      if (proj.github) block.push(`- **Repository**: ${proj.github}`);
      block.push(`- **Description**: ${proj.description}`);
      block.push("");
      return block;
    }),
    "## Selected Publications",
    "",
    ...(articles || []).flatMap((art) => {
      const urlPart = art.url ? ` (${art.url})` : "";
      const meta = [art.publisher, art.date, art.readTime, art.tag].filter(Boolean).join(" · ");
      const block = [`- **"${art.title}"**${urlPart}`];
      if (meta) block.push(`  *Metadata*: ${meta}`);
      block.push(`  *Summary*: ${art.description}`);
      return block;
    }),
    "",
    "## Full Skills Taxonomy",
    "",
    ...(skillCategories || []).map((cat) => `- **${cat.name}**: ${(cat.skills || []).join(", ")}`),
    "",
  ];

  return lines.join("\n");
}

mkdirSync(publicDir, { recursive: true });
writeFileSync(resolve(publicDir, "llms.txt"), buildLlmsTxt(), "utf8");
writeFileSync(resolve(publicDir, "llms-full.txt"), buildLlmsFullTxt(), "utf8");
console.log("[generate-llms] Updated public/llms.txt and public/llms-full.txt from portfolio.json");
