import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { playTactileClick } from "@/lib/sound";

interface AdminLoginProps {
  configured: boolean;
  missingEnvVars: string[];
  onSuccess: () => void;
}

export function AdminLogin({ configured, missingEnvVars, onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || loading) return;

    playTactileClick();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to sign in. Please check your passcode.");
        return;
      }

      setPassword("");
      onSuccess();
    } catch {
      setError("Network error while reaching /api/login. Make sure you run via Vercel or `vercel dev`.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between p-4 sm:p-8 antialiased">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Portfolio</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm mx-auto my-12">
        <div className="p-6 sm:p-8 rounded-2xl border border-border bg-card/30 shadow-sm">
          <div className="w-10 h-10 rounded-xl border border-border bg-background flex items-center justify-center mb-5">
            <Lock size={17} className="text-foreground" />
          </div>

          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1">
            Private Workspace
          </p>
          <h1 className="font-serif text-3xl font-light tracking-tight text-foreground mb-2">
            Portfolio CMS
          </h1>
          <p className="text-xs text-muted-foreground leading-relaxed mb-6">
            Enter your admin passcode to edit site content and commit updates straight to GitHub.
          </p>

          {!configured && (
            <div className="mb-5 p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-foreground space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-amber-600 dark:text-amber-400">
                <AlertCircle size={13} />
                <span>Environment setup required</span>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Set these variables in Vercel (or <code className="font-mono">.env.local</code>):
              </p>
              <div className="flex flex-wrap gap-1 pt-0.5">
                {missingEnvVars.map((name) => (
                  <code
                    key={name}
                    className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-background/80 border border-border"
                  >
                    {name}
                  </code>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5"
              >
                Passcode
              </label>
              <div className="relative">
                <input
                  id="admin-passcode"
                  type={showPassword ? "text" : "password"}
                  autoFocus
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/40 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Unlock CMS</span>
              )}
            </button>
          </form>
        </div>
      </div>

      <p className="text-center font-mono text-[11px] text-muted-foreground/60">
        GitHub-backed · Vercel Serverless API · No database
      </p>
    </div>
  );
}
