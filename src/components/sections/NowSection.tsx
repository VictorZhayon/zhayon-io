import { nowData } from "@/constants/data";
import { ArrowUpRight, Hammer, PenTool, BookOpen, Music } from "lucide-react";
import { playTactileClick } from "@/lib/sound";
import { SpotlightCard } from "@/components/SpotlightCard";

const iconMap: Record<string, React.ReactNode> = {
  Building: <Hammer size={15} className="text-muted-foreground" />,
  Writing: <PenTool size={15} className="text-muted-foreground" />,
  Researching: <BookOpen size={15} className="text-muted-foreground" />,
  Listening: <Music size={15} className="text-muted-foreground" />,
};

export function NowSection() {
  return (
    <section id="now" className="py-12 border-b border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h2 className="section-label mb-0">01 // Currently · Now</h2>
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Updated {nowData.lastUpdated}</span>
        </div>
      </div>

      <p className="text-foreground/80 text-[15px] sm:text-base leading-relaxed mb-8">
        Inspired by Derek Sivers'{" "}
        <a
          href="https://nownownow.com/about"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playTactileClick()}
          className="text-foreground underline underline-offset-4 hover:opacity-80 inline-flex items-center gap-0.5"
        >
          <span>/now page movement</span>
          <ArrowUpRight size={12} className="text-muted-foreground" />
        </a>
        —a public dispatch on what I am prioritizing, building, and learning at this exact moment in time.
      </p>

      {/* 4 Focused Pillars in 2-column editorial grid with cursor spotlight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {nowData.items.map((item) => (
          <SpotlightCard
            key={item.label}
            className="p-4 sm:p-5 rounded-xl border border-border/50 bg-card/25 hover:bg-card/50 hover:border-border transition-all duration-200"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                {iconMap[item.label] || null}
                <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </span>
              </div>
            </div>

            <h3 className="text-sm sm:text-[15px] font-medium text-foreground mb-1.5">
              {item.focus}
            </h3>

            <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
              {item.description}
            </p>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}
