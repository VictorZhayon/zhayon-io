import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  FolderKanban,
  Heart,
  Link2,
  Loader2,
  LogOut,
  Redo2,
  RefreshCw,
  RotateCcw,
  Save,
  Undo2,
  User,
  Wrench,
} from "lucide-react";
import type { PortfolioContent } from "@/types/portfolio";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AdminLogin } from "@/components/admin/AdminLogin";
import {
  ExperienceEditor,
  HobbiesEditor,
  NowEditor,
  ProfileEditor,
  ProjectsEditor,
  SkillsEditor,
  SocialsEditor,
  WritingEditor,
} from "@/components/admin/AdminEditors";
import { AdminJsonEditor } from "@/components/admin/AdminJsonEditor";
import { playCelebrationChord, playTactileClick, playTactileTick } from "@/lib/sound";

type TabId =
  | "profile"
  | "now"
  | "experience"
  | "projects"
  | "writing"
  | "hobbies"
  | "skills"
  | "socials"
  | "json";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: "profile", label: "Profile", icon: <User size={14} /> },
  { id: "now", label: "Now", icon: <Compass size={14} /> },
  { id: "experience", label: "Experience", icon: <Briefcase size={14} /> },
  { id: "projects", label: "Projects", icon: <FolderKanban size={14} /> },
  { id: "writing", label: "Writing", icon: <BookOpen size={14} /> },
  { id: "hobbies", label: "Hobbies", icon: <Heart size={14} /> },
  { id: "skills", label: "Skills", icon: <Wrench size={14} /> },
  { id: "socials", label: "Socials", icon: <Link2 size={14} /> },
  { id: "json", label: "Raw JSON", icon: <Code2 size={14} /> },
];

interface RepoMeta {
  owner: string;
  repo: string;
  branch: string;
  path: string;
}

interface PublishBanner {
  type: "success" | "error" | "conflict";
  text: string;
  commitUrl?: string;
  commitSha?: string;
}

export default function Admin() {
  const [authState, setAuthState] = useState<"checking" | "locked" | "authenticated">("checking");
  const [configured, setConfigured] = useState(true);
  const [missingEnvVars, setMissingEnvVars] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [loadingContent, setLoadingContent] = useState(false);
  const [saving, setSaving] = useState(false);

  const [sha, setSha] = useState<string>("");
  const [meta, setMeta] = useState<RepoMeta | null>(null);
  const [savedContent, setSavedContent] = useState<PortfolioContent | null>(null);
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [undoStack, setUndoStack] = useState<PortfolioContent[]>([]);
  const [redoStack, setRedoStack] = useState<PortfolioContent[]>([]);

  const [commitMessage, setCommitMessage] = useState("chore(content): update portfolio via /admin");
  const [banner, setBanner] = useState<PublishBanner | null>(null);

  // Set page title and prevent search engine indexing of /admin
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "CMS · Victor Zion";

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const prevRobots = robotsMeta?.content || "";
    const createdMeta = !robotsMeta;
    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.name = "robots";
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = "noindex, nofollow";

    return () => {
      document.title = prevTitle;
      if (createdMeta && robotsMeta) {
        robotsMeta.remove();
      } else if (robotsMeta) {
        robotsMeta.content = prevRobots;
      }
    };
  }, []);

  const isDirty = useMemo(() => {
    if (!content || !savedContent) return false;
    return JSON.stringify(content) !== JSON.stringify(savedContent);
  }, [content, savedContent]);

  // Warn before closing tab with unsaved edits
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const loadContent = useCallback(async () => {
    setLoadingContent(true);
    setBanner(null);

    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (res.status === 401) {
        setAuthState("locked");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        content?: PortfolioContent;
        sha?: string;
        meta?: RepoMeta;
        error?: string;
      };

      if (!res.ok || !data.content || !data.sha) {
        setBanner({
          type: "error",
          text: data.error || "Failed to load portfolio content from GitHub.",
        });
        return;
      }

      setContent(data.content);
      setSavedContent(data.content);
      setSha(data.sha);
      setMeta(data.meta || null);
      setUndoStack([]);
      setRedoStack([]);
    } catch {
      setBanner({
        type: "error",
        text: "Network error reaching /api/content. Ensure Vercel serverless functions are running.",
      });
    } finally {
      setLoadingContent(false);
    }
  }, []);

  // Check session on initial load
  useEffect(() => {
    let mounted = true;
    fetch("/api/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { authenticated?: boolean; configured?: boolean; missing?: string[] }) => {
        if (!mounted) return;
        setConfigured(data.configured !== false);
        setMissingEnvVars(Array.isArray(data.missing) ? data.missing : []);
        if (data.authenticated) {
          setAuthState("authenticated");
          void loadContent();
        } else {
          setAuthState("locked");
        }
      })
      .catch(() => {
        if (!mounted) return;
        setAuthState("locked");
      });

    return () => {
      mounted = false;
    };
  }, [loadContent]);

  // Apply content mutation with step-by-step undo/redo support (StrictMode-safe)
  const applyDraftChange = useCallback(
    (next: PortfolioContent) => {
      if (content) {
        setUndoStack((stack) => [...stack.slice(-39), content]);
        setRedoStack([]);
      }
      setContent(next);
      setBanner((curr) => (curr?.type === "success" ? null : curr));
    },
    [content]
  );

  const handleUndo = () => {
    if (undoStack.length === 0 || !content) return;
    playTactileTick();
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setRedoStack((stack) => [...stack, content]);
    setContent(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !content) return;
    playTactileTick();
    const next = redoStack[redoStack.length - 1];
    setRedoStack((stack) => stack.slice(0, -1));
    setUndoStack((stack) => [...stack, content]);
    setContent(next);
  };

  const handleRevertAll = () => {
    if (!savedContent) return;
    playTactileClick();
    if (content) {
      setUndoStack((stack) => [...stack.slice(-39), content]);
      setRedoStack([]);
    }
    setContent(savedContent);
    setBanner(null);
  };

  const handlePublish = async () => {
    if (!content || !sha || !isDirty || saving) return;
    playTactileClick();
    setSaving(true);
    setBanner(null);

    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          sha,
          message: commitMessage.trim() || "chore(content): update portfolio via /admin",
        }),
      });

      if (res.status === 401) {
        setAuthState("locked");
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        sha?: string;
        commit?: { sha?: string; url?: string; message?: string };
        error?: string;
      };

      if (res.status === 409) {
        setBanner({
          type: "conflict",
          text:
            data.error ||
            "The file changed on GitHub since you loaded it. Reload the latest version to avoid overwriting it.",
        });
        return;
      }

      if (!res.ok || !data.sha) {
        setBanner({
          type: "error",
          text: data.error || "Failed to publish changes to GitHub.",
        });
        return;
      }

      setSha(data.sha);
      setSavedContent(content);
      setUndoStack([]);
      setRedoStack([]);
      playCelebrationChord();
      setBanner({
        type: "success",
        text: "Committed to GitHub. Vercel will automatically rebuild & publish in ~30–60s.",
        commitUrl: data.commit?.url,
        commitSha: data.commit?.sha ? data.commit.sha.slice(0, 7) : undefined,
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while committing changes. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    playTactileClick();
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    setAuthState("locked");
    setContent(null);
    setSavedContent(null);
    setSha("");
  };

  if (authState === "checking") {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Loader2 size={15} className="animate-spin" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  if (authState === "locked") {
    return (
      <AdminLogin
        configured={configured}
        missingEnvVars={missingEnvVars}
        onSuccess={() => {
          setAuthState("authenticated");
          void loadContent();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground antialiased pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-serif text-xl font-medium tracking-tight text-foreground whitespace-nowrap">
              Portfolio CMS
            </span>
            {meta && (
              <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 rounded-full border border-border/70 bg-card/40 text-muted-foreground truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>
                  {meta.owner}/{meta.repo} · {meta.branch}
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Undo / Redo */}
            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              title="Undo last edit"
              aria-label="Undo"
              className="p-2 rounded-lg border border-border/70 bg-card/40 hover:bg-card text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              disabled={redoStack.length === 0}
              onClick={handleRedo}
              title="Redo edit"
              aria-label="Redo"
              className="p-2 rounded-lg border border-border/70 bg-card/40 hover:bg-card text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Redo2 size={14} />
            </button>

            <button
              type="button"
              disabled={loadingContent}
              onClick={() => {
                playTactileTick();
                void loadContent();
              }}
              title="Reload latest from GitHub"
              aria-label="Reload from GitHub"
              className="p-2 rounded-lg border border-border/70 bg-card/40 hover:bg-card text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors cursor-pointer"
            >
              <RefreshCw size={14} className={loadingContent ? "animate-spin" : ""} />
            </button>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] rounded-lg border border-border/70 bg-card/40 hover:bg-card text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>Live Site</span>
              <ArrowUpRight size={12} />
            </Link>

            <ThemeToggle />

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-border/70 bg-card/40 hover:bg-card text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <LogOut size={14} />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Status / Publish Banner */}
        {banner && (
          <div
            className={`mb-6 p-3.5 rounded-xl border text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
              banner.type === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : banner.type === "conflict"
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                  : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400"
            }`}
          >
            <div className="flex items-start gap-2">
              {banner.type === "success" ? (
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
              )}
              <span>{banner.text}</span>
            </div>

            {banner.type === "success" && banner.commitUrl && (
              <a
                href={banner.commitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs underline underline-offset-4 shrink-0"
              >
                <span>Commit {banner.commitSha || ""}</span>
                <ArrowUpRight size={12} />
              </a>
            )}

            {banner.type === "conflict" && (
              <button
                type="button"
                onClick={() => void loadContent()}
                className="px-3 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium shrink-0 cursor-pointer"
              >
                Reload Latest
              </button>
            )}
          </div>
        )}

        {loadingContent && !content ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-muted-foreground font-mono text-xs">
            <Loader2 size={20} className="animate-spin" />
            <span>Loading portfolio.json from GitHub...</span>
          </div>
        ) : !content || !savedContent ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-sm text-muted-foreground">Could not load content from GitHub.</p>
            <button
              type="button"
              onClick={() => void loadContent()}
              className="px-4 py-2 rounded-lg bg-foreground text-background text-xs font-medium cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[210px_1fr] gap-6 lg:gap-8">
            {/* Section Navigation */}
            <nav
              aria-label="CMS sections"
              className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 lg:sticky lg:top-24 lg:self-start"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playTactileTick();
                      setActiveTab(tab.id);
                    }}
                    className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-mono transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-foreground text-background font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-card/60"
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Active Editor Panel */}
            <section className="min-w-0">
              {activeTab === "profile" && (
                <ProfileEditor
                  data={content.personalData}
                  onChange={(personalData) => applyDraftChange({ ...content, personalData })}
                />
              )}
              {activeTab === "now" && (
                <NowEditor
                  data={content.nowData}
                  onChange={(nowData) => applyDraftChange({ ...content, nowData })}
                />
              )}
              {activeTab === "experience" && (
                <ExperienceEditor
                  items={content.experiences}
                  onChange={(experiences) => applyDraftChange({ ...content, experiences })}
                />
              )}
              {activeTab === "projects" && (
                <ProjectsEditor
                  items={content.featuredProjects}
                  onChange={(featuredProjects) =>
                    applyDraftChange({ ...content, featuredProjects })
                  }
                />
              )}
              {activeTab === "writing" && (
                <WritingEditor
                  items={content.articles}
                  onChange={(articles) => applyDraftChange({ ...content, articles })}
                />
              )}
              {activeTab === "hobbies" && (
                <HobbiesEditor
                  items={content.hobbies}
                  onChange={(hobbies) => applyDraftChange({ ...content, hobbies })}
                />
              )}
              {activeTab === "skills" && (
                <SkillsEditor
                  items={content.skillCategories}
                  onChange={(skillCategories) =>
                    applyDraftChange({ ...content, skillCategories })
                  }
                />
              )}
              {activeTab === "socials" && (
                <SocialsEditor
                  items={content.socialLinks}
                  onChange={(socialLinks) => applyDraftChange({ ...content, socialLinks })}
                />
              )}
              {activeTab === "json" && (
                <AdminJsonEditor
                  content={content}
                  savedContent={savedContent}
                  onApply={applyDraftChange}
                  onRevertAll={handleRevertAll}
                />
              )}
            </section>
          </div>
        )}
      </main>

      {/* Sticky Bottom Publish Bar */}
      {content && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  isDirty ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
                }`}
              />
              <span className="font-mono text-xs text-muted-foreground">
                {isDirty ? "Unsaved changes" : "In sync with GitHub"}
              </span>
            </div>

            <input
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Commit message..."
              className="flex-1 min-w-0 rounded-lg border border-border bg-card/30 px-3 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-foreground/40"
            />

            <div className="flex items-center gap-2 shrink-0">
              {isDirty && (
                <button
                  type="button"
                  onClick={handleRevertAll}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-border bg-card/40 hover:bg-card text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Revert</span>
                </button>
              )}

              <button
                type="button"
                disabled={!isDirty || saving}
                onClick={handlePublish}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[38px] rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    <span>Save & Publish</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
