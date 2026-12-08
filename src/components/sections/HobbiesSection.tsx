import { hobbies } from "@/constants/data";
import { Headphones, Swords, Search, BookMarked, Gamepad2, Dumbbell, ArrowUpRight } from "lucide-react";
import { openChessPuzzleModal } from "@/components/ChessPuzzleModal";
import { useChessRapidElo } from "@/lib/chess";

const iconMap: Record<string, React.ReactNode> = {
  "Music": <Headphones size={15} className="text-muted-foreground" />,
  "Chess": <Swords size={15} className="text-muted-foreground" />,
  "Research": <Search size={15} className="text-muted-foreground" />,
  "Journaling": <BookMarked size={15} className="text-muted-foreground" />,
  "Gaming": <Gamepad2 size={15} className="text-muted-foreground" />,
  "Fitness": <Dumbbell size={15} className="text-muted-foreground" />,
};

export function HobbiesSection() {
  const rapidElo = useChessRapidElo();

  return (
    <section id="hobbies" className="py-12 border-b border-border">
      <h2 className="section-label">05 // Beyond Code</h2>

      <p className="text-foreground/80 text-[15px] sm:text-base leading-relaxed mb-6">
        When I step away from terminals and architecture diagrams, I keep my curiosity engaged through a mix of strategic thinking, music, research, and physical discipline.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 lg:gap-4">
        {hobbies.map((hobby) => {
          const isChess = hobby.title === "Chess";

          if (isChess) {
            return (
              <button
                key={hobby.title}
                type="button"
                onClick={openChessPuzzleModal}
                className="group text-left p-4 rounded-xl border border-border/40 bg-card/20 hover:bg-card/50 hover:border-border transition-all cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    {iconMap[hobby.title]}
                    <h3 className="text-sm font-medium text-foreground">
                      {hobby.title}
                    </h3>
                    {rapidElo !== null && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-card/70 border border-border/60 text-muted-foreground">
                        Rapid {rapidElo}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-muted-foreground/75 group-hover:text-foreground transition-colors">
                    <span>Play</span>
                    <ArrowUpRight size={11} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pl-6">
                  {hobby.description}
                </p>
              </button>
            );
          }

          return (
            <div
              key={hobby.title}
              className="p-4 rounded-xl border border-border/40 bg-card/20 hover:bg-card/40 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1.5">
                {iconMap[hobby.title]}
                <h3 className="text-sm font-medium text-foreground">
                  {hobby.title}
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pl-6">
                {hobby.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
