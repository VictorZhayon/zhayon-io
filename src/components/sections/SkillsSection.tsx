import { useState } from "react";
import { skillCategories, featuredProjects } from "@/constants/data";
import { doesSkillMatchProject } from "@/lib/skillMatch";
import { playTactileTick } from "@/lib/sound";

interface SkillsSectionProps {
  selectedSkill?: string | null;
  onSelectSkill?: (skill: string | null) => void;
}

export function SkillsSection({ selectedSkill = null, onSelectSkill }: SkillsSectionProps) {
  const [clientOnlyNotice, setClientOnlyNotice] = useState<string | null>(null);

  const handleSkillClick = (skill: string) => {
    playTactileTick();

    if (selectedSkill === skill) {
      onSelectSkill?.(null);
      setClientOnlyNotice(null);
      return;
    }

    const matchesAny = featuredProjects.some((project) =>
      doesSkillMatchProject(skill, project)
    );

    if (matchesAny) {
      setClientOnlyNotice(null);
      onSelectSkill?.(skill);
      const projectsEl = document.getElementById("projects");
      if (projectsEl) {
        projectsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      onSelectSkill?.(null);
      setClientOnlyNotice(skill);
      window.setTimeout(() => {
        setClientOnlyNotice((curr) => (curr === skill ? null : curr));
      }, 2800);
    }
  };

  return (
    <section id="skills" className="py-12 border-b border-border">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <h2 className="section-label mb-0">06 // Skills & Toolkit</h2>
        <span className="font-mono text-[11px] text-muted-foreground/75">
          {clientOnlyNotice
            ? `${clientOnlyNotice} — used across production & client systems`
            : "Click a skill to spotlight matching projects"}
        </span>
      </div>

      <div className="space-y-6">
        {skillCategories.map((group) => (
          <div key={group.name} className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-6">
            <h3 className="font-mono text-xs text-muted-foreground w-40 shrink-0 pt-1 font-normal">
              {group.name}
            </h3>
            <div className="flex flex-wrap gap-1.5 flex-1">
              {group.skills.map((skill) => {
                const isSelected = selectedSkill === skill;
                const hasProjectMatch = featuredProjects.some((p) =>
                  doesSkillMatchProject(skill, p)
                );

                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleSkillClick(skill)}
                    title={
                      hasProjectMatch
                        ? `Highlight projects using ${skill}`
                        : `${skill} (production & client stack)`
                    }
                    className={`inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded-md border transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? "bg-foreground text-background border-foreground shadow-sm"
                        : "bg-card/60 hover:bg-card text-foreground/80 hover:text-foreground border-border/40 hover:border-border"
                    }`}
                  >
                    <span>{skill}</span>
                    {hasProjectMatch && !isSelected && (
                      <span
                        aria-hidden="true"
                        className="w-1 h-1 rounded-full bg-emerald-500/70"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
