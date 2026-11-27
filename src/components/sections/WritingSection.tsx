import { useState } from "react";
import { articles } from "@/constants/data";
import { ArrowUpRight, BookOpen, Clock, Copy, Check } from "lucide-react";
import { playTactileClick, playTactileTick } from "@/lib/sound";

export function WritingSection() {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const handleCopy = (url: string) => {
    playTactileTick();
    try {
      navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <section id="writing" className="py-12 border-b border-border">
      <h2 className="section-label">04 // Writing & Documentation</h2>

      <p className="text-foreground/80 text-[15px] sm:text-base leading-relaxed mb-8">
        I believe clear writing is an engineering multiplier. When we document systems with precision, we eliminate ambiguity and make complex architectures approachable.
      </p>

      <div className="divide-y divide-border/60">
        {articles.slice(0, 3).map((article) => {
          const isCopied = copiedUrl === article.url;

          return (
            <article key={article.title} className="py-6 first:pt-0 last:pb-0 group">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                <h3 className="text-base font-medium text-foreground">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playTactileClick()}
                    className="inline-flex items-center gap-1.5 hover:underline underline-offset-4 decoration-muted-foreground group-hover:text-primary transition-colors"
                  >
                    <span>{article.title}</span>
                    <ArrowUpRight
                      size={14}
                      className="text-muted-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    />
                  </a>
                </h3>

                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground shrink-0 pt-0.5 sm:pt-0">
                  {article.tag && (
                    <span className="px-1.5 py-0.5 rounded bg-card/60 border border-border/40 text-[11px] text-foreground/80">
                      {article.tag}
                    </span>
                  )}
                  {article.readTime && (
                    <span className="inline-flex items-center gap-1 text-[11px]">
                      <Clock size={11} className="text-muted-foreground/80" />
                      {article.readTime}
                    </span>
                  )}
                  <span>· {article.publisher}</span>
                  {article.date && <span>· {article.date}</span>}

                  <button
                    onClick={() => handleCopy(article.url)}
                    className="p-1 rounded hover:bg-card text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                    title="Copy essay link"
                    aria-label={`Copy link for ${article.title}`}
                  >
                    {isCopied ? (
                      <Check size={12} className="text-emerald-500" />
                    ) : (
                      <Copy size={12} />
                    )}
                  </button>
                </div>
              </div>

              <p className="text-sm text-foreground/75 leading-relaxed">
                {article.description}
              </p>
            </article>
          );
        })}
      </div>

      {/* Medium archive button */}
      <div className="mt-8 pt-4">
        <a
          href="https://medium.com/@victorzion1"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playTactileClick()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-border/60 bg-card/30 hover:bg-card text-xs font-medium text-muted-foreground hover:text-foreground transition-all group select-none active:scale-[0.98]"
        >
          <BookOpen size={14} />
          <span>Read more articles on Medium</span>
          <ArrowUpRight
            size={13}
            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
          />
        </a>
      </div>
    </section>
  );
}
