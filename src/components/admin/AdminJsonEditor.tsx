import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import type { PortfolioContent } from "@/types/portfolio";
import { SectionHeader } from "./AdminFieldPrimitives";
import { playTactileClick, playTactileTick } from "@/lib/sound";

const SECTION_LABELS: Record<keyof PortfolioContent, string> = {
  personalData: "Profile & Bio",
  nowData: "Now Dispatch",
  experiences: "Experience",
  featuredProjects: "Projects",
  articles: "Writing",
  hobbies: "Hobbies",
  skillCategories: "Skills",
  socialLinks: "Social Links",
};

interface AdminJsonEditorProps {
  content: PortfolioContent;
  savedContent: PortfolioContent;
  onApply: (next: PortfolioContent) => void;
  onRevertAll: () => void;
}

export function AdminJsonEditor({
  content,
  savedContent,
  onApply,
  onRevertAll,
}: AdminJsonEditorProps) {
  const [rawText, setRawText] = useState(() => JSON.stringify(content, null, 2));
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // Sync raw text whenever visual edits or undo/revert change `content`
  useEffect(() => {
    setRawText(JSON.stringify(content, null, 2));
    setStatusMsg(null);
  }, [content]);

  const changedSections = useMemo(() => {
    const keys = Object.keys(SECTION_LABELS) as (keyof PortfolioContent)[];
    return keys.filter(
      (key) => JSON.stringify(content[key]) !== JSON.stringify(savedContent[key])
    );
  }, [content, savedContent]);

  const parseCheck = useMemo(() => {
    try {
      const parsed = JSON.parse(rawText) as unknown;
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        return { ok: false as const, error: "Root JSON must be an object." };
      }
      const requiredKeys = Object.keys(SECTION_LABELS);
      const missing = requiredKeys.filter((k) => !(k in (parsed as Record<string, unknown>)));
      if (missing.length > 0) {
        return { ok: false as const, error: `Missing required keys: ${missing.join(", ")}` };
      }
      return { ok: true as const, parsed: parsed as PortfolioContent };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Invalid JSON syntax.",
      };
    }
  }, [rawText]);

  const handleFormat = () => {
    if (!parseCheck.ok) return;
    playTactileTick();
    setRawText(JSON.stringify(parseCheck.parsed, null, 2));
    setStatusMsg({ type: "ok", text: "Formatted JSON." });
  };

  const handleApply = () => {
    if (!parseCheck.ok) {
      setStatusMsg({ type: "error", text: parseCheck.error });
      return;
    }
    playTactileClick();
    onApply(parseCheck.parsed);
    setStatusMsg({ type: "ok", text: "Applied JSON changes to draft." });
  };

  return (
    <div>
      <SectionHeader
        title="Raw JSON & Diff Preview"
        description="Inspect pending changes against the live GitHub file or edit src/content/portfolio.json directly."
      />

      {/* Diff summary against live GitHub snapshot */}
      <div className="mb-5 p-4 rounded-xl border border-border/70 bg-card/25">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Pending Changes vs GitHub
          </span>
          {changedSections.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onRevertAll();
              }}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>Revert all to live</span>
            </button>
          )}
        </div>

        {changedSections.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
            <CheckCircle2 size={14} className="text-emerald-500" />
            <span>Draft matches the live GitHub file exactly.</span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {changedSections.map((key) => (
              <span
                key={key}
                className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              >
                Modified: {SECTION_LABELS[key]}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 text-xs font-mono">
          {parseCheck.ok ? (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={13} />
              <span>Valid JSON</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
              <AlertCircle size={13} />
              <span>{parseCheck.error}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!parseCheck.ok}
            onClick={handleFormat}
            className="px-3 py-1.5 rounded-lg border border-border bg-card/40 hover:bg-card text-xs font-mono text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Format
          </button>
          <button
            type="button"
            disabled={!parseCheck.ok}
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Sparkles size={12} />
            <span>Apply JSON to Draft</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`mb-3 px-3 py-2 rounded-lg text-xs font-mono border ${
            statusMsg.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      <textarea
        value={rawText}
        onChange={(e) => {
          setRawText(e.target.value);
          setStatusMsg(null);
        }}
        spellCheck={false}
        className="w-full min-h-[480px] rounded-xl border border-border bg-card/20 p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none focus:ring-1 focus:ring-foreground/40 resize-y"
      />
    </div>
  );
}
