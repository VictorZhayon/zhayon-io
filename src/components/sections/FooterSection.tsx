import { useState, useEffect } from "react";
import { personalData } from "@/constants/data";
import { ArrowUpRight, GitCommit } from "lucide-react";
import { playTactileClick, playPianoNote } from "@/lib/sound";

interface LatestDispatch {
  message: string;
  sha: string;
  repo: string;
  timeAgo: string;
  url: string;
}

function formatRelativeTime(dateString: string): string {
  try {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return "just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}h ago`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 30) return `${diffDay}d ago`;
    return `${Math.floor(diffDay / 30)}mo ago`;
  } catch {
    return "recently";
  }
}

export function FooterSection() {
  const [dispatch, setDispatch] = useState<LatestDispatch>({
    message: "feat(core): refine architecture, now dispatch & tactile audio",
    sha: "e4f89b",
    repo: "zhayon-io",
    timeAgo: "recently",
    url: "https://github.com/VictorZhayon",
  });

  useEffect(() => {
    async function fetchLatestDispatch() {
      try {
        const res = await fetch("https://api.github.com/users/VictorZhayon/events/public");
        if (!res.ok) return;
        const events = await res.json();
        const pushEvent = events.find(
          (e: any) => e.type === "PushEvent" && e.payload?.commits?.length > 0
        );

        if (pushEvent) {
          const commit = pushEvent.payload.commits[pushEvent.payload.commits.length - 1];
          const repoName = pushEvent.repo?.name
            ? pushEvent.repo.name.replace("VictorZhayon/", "")
            : "zhayon-io";
          const shortSha = commit.sha ? commit.sha.substring(0, 7) : "commit";
          const firstLine = (commit.message || "Commit update").split("\n")[0];

          setDispatch({
            message: firstLine,
            sha: shortSha,
            repo: repoName,
            timeAgo: formatRelativeTime(pushEvent.created_at),
            url: `https://github.com/${pushEvent.repo.name}/commit/${commit.sha}`,
          });
        }
      } catch {
        // Fall back gracefully
      }
    }

    fetchLatestDispatch();
  }, []);

  return (
    <footer className="pt-12 pb-8">
      {/* Live GitHub Dispatch Pulse Metric */}
      <div className="mb-6 flex items-center justify-start">
        <div className="w-full sm:w-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/60 bg-card/30 text-xs font-mono text-muted-foreground select-none flex-wrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <GitCommit size={13} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground/70 hidden sm:inline">Latest dispatch:</span>
          <a
            href={dispatch.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playTactileClick()}
            className="text-foreground hover:underline truncate max-w-[170px] min-[380px]:max-w-[220px] sm:max-w-[340px] md:max-w-[460px] lg:max-w-[540px]"
            title={dispatch.message}
          >
            {dispatch.message}
          </a>
          <span className="text-muted-foreground/50 shrink-0">({dispatch.sha})</span>
          <span className="text-muted-foreground/60 shrink-0">· {dispatch.timeAgo}</span>
          <ArrowUpRight size={11} className="text-muted-foreground/60 shrink-0" />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground font-mono text-center sm:text-left">
        <div>
          <span>© {new Date().getFullYear()} {personalData.name}.</span>
          <span className="ml-2 text-muted-foreground/60">Crafted with intent.</span>
        </div>
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-4">
          <a
            href={`mailto:${personalData.email}`}
            onClick={() => playTactileClick()}
            className="hover:text-foreground transition-colors"
          >
            {personalData.email}
          </a>
          <span>·</span>
          <a
            href="https://github.com/VictorZhayon"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playTactileClick()}
            className="hover:text-foreground transition-colors"
          >
            GitHub
          </a>
          <span>·</span>
          <a
            href="https://www.linkedin.com/in/victor-zion-1b85a440a"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playTactileClick()}
            className="hover:text-foreground transition-colors"
          >
            LinkedIn
          </a>
          <span>·</span>
          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playTactileClick()}
            className="hover:text-foreground transition-colors"
            title="LLM-readable site manifest"
          >
            llms.txt
          </a>
        </div>
      </div>

      {/* Interactive "Piano Keys" Editorial Typographic Watermark */}
      <div
        className="w-full overflow-hidden border-t border-border/30 mt-10 select-none"
        aria-label={`${personalData.name} interactive typographic piano watermark`}
      >
        <div className="font-serif italic font-light text-[clamp(3.5rem,13vw,7.5rem)] tracking-tighter leading-none py-6 whitespace-nowrap text-center flex items-center justify-center">
          {personalData.name.split("").map((char, idx) =>
            char === " " ? (
              <span key={idx} className="inline-block w-[0.26em]" aria-hidden="true">
                &nbsp;
              </span>
            ) : (
              <span
                key={idx}
                onMouseEnter={() => playPianoNote(idx)}
                onClick={() => playPianoNote(idx)}
                className="inline-block text-foreground/[0.06] dark:text-foreground/[0.08] hover:text-foreground/40 dark:hover:text-foreground/50 hover:-translate-y-2.5 sm:hover:-translate-y-3.5 hover:drop-shadow-[0_6px_16px_rgba(120,120,120,0.2)] transition-all duration-200 ease-out cursor-pointer px-[0.01em]"
              >
                {char}
              </span>
            )
          )}
        </div>
      </div>
    </footer>
  );
}
