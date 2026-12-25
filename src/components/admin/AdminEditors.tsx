import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type {
  Article,
  Experience,
  Hobby,
  NowData,
  PersonalData,
  Project,
  SkillCategory,
  SocialLink,
} from "@/types/portfolio";
import {
  FieldLabel,
  inputBaseClass,
  ItemCardControls,
  moveArrayItem,
  SectionHeader,
  TagListEditor,
  TextAreaField,
  TextField,
} from "./AdminFieldPrimitives";
import { playTactileClick, playTactileTick } from "@/lib/sound";

const SOCIAL_ICONS = ["github", "linkedin", "calendar", "medium", "x", "email"];
const NOW_LABELS = ["Building", "Writing", "Researching", "Listening"];
const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Freelance",
  "Internship",
  "Advisory",
  "Volunteer",
];

function EmploymentTypeField({
  value,
  onChange,
  label = "Role Type",
}: {
  value: string;
  onChange: (next: string) => void;
  label?: string;
}) {
  const isPreset = value === "" || EMPLOYMENT_TYPES.includes(value);
  const [customMode, setCustomMode] = useState(!isPreset);
  const showCustomInput = customMode || !isPreset;
  const selectValue = showCustomInput ? "__custom__" : value;

  return (
    <div>
      <FieldLabel label={label} hint="Optional" />
      <div className="flex flex-col gap-2">
        <select
          value={selectValue}
          onChange={(e) => {
            const val = e.target.value;
            if (val === "__custom__") {
              setCustomMode(true);
              if (isPreset) onChange("");
            } else {
              setCustomMode(false);
              onChange(val);
            }
          }}
          className={inputBaseClass}
        >
          <option value="">Unspecified</option>
          {EMPLOYMENT_TYPES.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
          <option value="__custom__">Custom...</option>
        </select>

        {showCustomInput && (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g., Fractional, Retainer..."
            className={inputBaseClass}
          />
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   1. Profile & Bio
   ========================================================================== */
export function ProfileEditor({
  data,
  onChange,
}: {
  data: PersonalData;
  onChange: (next: PersonalData) => void;
}) {
  const update = <K extends keyof PersonalData>(key: K, val: PersonalData[K]) =>
    onChange({ ...data, [key]: val });

  return (
    <div>
      <SectionHeader
        title="Profile & Bio"
        description="Core identity, headline, contact email, booking link, and hero narrative paragraphs."
      />

      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="Full Name" value={data.name} onChange={(v) => update("name", v)} />
          <TextField
            label="Alternate Name"
            value={data.alternateName}
            onChange={(v) => update("alternateName", v)}
          />
          <TextField
            label="Site Title"
            value={data.title}
            onChange={(v) => update("title", v)}
          />
          <TextField
            label="Location"
            value={data.location}
            onChange={(v) => update("location", v)}
          />
        </div>

        <TextField
          label="Hero Subtitle / Headline"
          value={data.subTitle}
          onChange={(v) => update("subTitle", v)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            label="Email"
            type="email"
            value={data.email}
            onChange={(v) => update("email", v)}
          />
          <TextField
            label="Booking URL (Cal.com)"
            type="url"
            value={data.bookingUrl}
            onChange={(v) => update("bookingUrl", v)}
          />
        </div>

        <div className="pt-2 border-t border-border/60">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Bio Paragraphs ({data.bioParagraphs.length})
            </span>
            <button
              type="button"
              onClick={() => {
                playTactileTick();
                update("bioParagraphs", [...data.bioParagraphs, ""]);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card/40 hover:bg-card text-xs font-medium text-foreground transition-colors cursor-pointer"
            >
              <Plus size={13} />
              <span>Add Paragraph</span>
            </button>
          </div>

          <div className="space-y-3">
            {data.bioParagraphs.map((para, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
                <ItemCardControls
                  index={idx}
                  total={data.bioParagraphs.length}
                  label={`Paragraph ${idx + 1}`}
                  onMoveUp={() => update("bioParagraphs", moveArrayItem(data.bioParagraphs, idx, idx - 1))}
                  onMoveDown={() => update("bioParagraphs", moveArrayItem(data.bioParagraphs, idx, idx + 1))}
                  onDelete={() =>
                    update(
                      "bioParagraphs",
                      data.bioParagraphs.filter((_, i) => i !== idx)
                    )
                  }
                />
                <TextAreaField
                  label="Text"
                  rows={3}
                  value={para}
                  onChange={(v) =>
                    update(
                      "bioParagraphs",
                      data.bioParagraphs.map((p, i) => (i === idx ? v : p))
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. Now Dispatch
   ========================================================================== */
export function NowEditor({
  data,
  onChange,
}: {
  data: NowData;
  onChange: (next: NowData) => void;
}) {
  return (
    <div>
      <SectionHeader
        title="Now Dispatch"
        description="Update your /now section metadata and focus pillars."
        count={data.items.length}
        addLabel="Add Pillar"
        onAdd={() =>
          onChange({
            ...data,
            items: [...data.items, { label: "Building", focus: "", description: "" }],
          })
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <TextField
          label="Last Updated"
          value={data.lastUpdated}
          onChange={(v) => onChange({ ...data, lastUpdated: v })}
          placeholder="e.g., December 2026"
        />
        <TextField
          label="Location / Timezone"
          value={data.location}
          onChange={(v) => onChange({ ...data, location: v })}
        />
      </div>

      <div className="mb-6">
        <TextField
          label="Status Summary"
          value={data.status}
          onChange={(v) => onChange({ ...data, status: v })}
        />
      </div>

      <div className="space-y-4">
        {data.items.map((item, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
            <ItemCardControls
              index={idx}
              total={data.items.length}
              label={item.label || `Pillar ${idx + 1}`}
              onMoveUp={() =>
                onChange({ ...data, items: moveArrayItem(data.items, idx, idx - 1) })
              }
              onMoveDown={() =>
                onChange({ ...data, items: moveArrayItem(data.items, idx, idx + 1) })
              }
              onDelete={() =>
                onChange({ ...data, items: data.items.filter((_, i) => i !== idx) })
              }
            />

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel label="Label" hint="Icons match built-in names" />
                  <select
                    value={NOW_LABELS.includes(item.label) ? item.label : "__custom__"}
                    onChange={(e) => {
                      const val = e.target.value === "__custom__" ? item.label : e.target.value;
                      onChange({
                        ...data,
                        items: data.items.map((it, i) => (i === idx ? { ...it, label: val } : it)),
                      });
                    }}
                    className={inputBaseClass}
                  >
                    {NOW_LABELS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    {!NOW_LABELS.includes(item.label) && (
                      <option value="__custom__">{item.label}</option>
                    )}
                  </select>
                </div>

                <TextField
                  label="Focus Headline"
                  value={item.focus}
                  onChange={(v) =>
                    onChange({
                      ...data,
                      items: data.items.map((it, i) => (i === idx ? { ...it, focus: v } : it)),
                    })
                  }
                />
              </div>

              <TextAreaField
                label="Description"
                rows={2}
                value={item.description}
                onChange={(v) =>
                  onChange({
                    ...data,
                    items: data.items.map((it, i) =>
                      i === idx ? { ...it, description: v } : it
                    ),
                  })
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   3. Experience (Supports flat single roles & grouped multi-role companies)
   ========================================================================== */
export function ExperienceEditor({
  items,
  onChange,
}: {
  items: Experience[];
  onChange: (next: Experience[]) => void;
}) {
  const toggleGrouped = (idx: number) => {
    playTactileTick();
    const exp = items[idx];
    if (exp.roles && exp.roles.length > 0) {
      const first = exp.roles[0];
      onChange(
        items.map((e, i) =>
          i === idx
            ? {
                company: e.company,
                title: first.title,
                period: first.period,
                employmentType: first.employmentType || "",
              }
            : e
        )
      );
    } else {
      onChange(
        items.map((e, i) =>
          i === idx
            ? {
                company: e.company,
                roles: [
                  {
                    title: e.title || "",
                    period: e.period || "",
                    employmentType: e.employmentType || "",
                  },
                ],
              }
            : e
        )
      );
    }
  };

  return (
    <div>
      <SectionHeader
        title="Experience"
        description="Manage single roles or grouped multi-role tenures, including role type (Full-time, Contract, etc.)."
        count={items.length}
        addLabel="Add Experience"
        onAdd={() =>
          onChange([{ title: "", company: "", period: "", employmentType: "" }, ...items])
        }
      />

      <div className="space-y-4">
        {items.map((exp, idx) => {
          const isGrouped = Boolean(exp.roles && exp.roles.length > 0);
          return (
            <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
              <ItemCardControls
                index={idx}
                total={items.length}
                label={exp.company || `Role ${idx + 1}`}
                onMoveUp={() => onChange(moveArrayItem(items, idx, idx - 1))}
                onMoveDown={() => onChange(moveArrayItem(items, idx, idx + 1))}
                onDelete={() => onChange(items.filter((_, i) => i !== idx))}
              />

              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="flex-1">
                    <TextField
                      label="Company"
                      value={exp.company}
                      onChange={(v) =>
                        onChange(items.map((e, i) => (i === idx ? { ...e, company: v } : e)))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleGrouped(idx)}
                    className="px-3 py-2 min-h-[38px] rounded-lg border border-border bg-card/40 hover:bg-card text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
                  >
                    {isGrouped ? "Switch to single role" : "Group multiple roles"}
                  </button>
                </div>

                {!isGrouped ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <TextField
                      label="Title"
                      value={exp.title || ""}
                      onChange={(v) =>
                        onChange(items.map((e, i) => (i === idx ? { ...e, title: v } : e)))
                      }
                    />
                    <TextField
                      label="Period"
                      value={exp.period || ""}
                      placeholder="e.g., Sept 2026 — Present"
                      onChange={(v) =>
                        onChange(items.map((e, i) => (i === idx ? { ...e, period: v } : e)))
                      }
                    />
                    <EmploymentTypeField
                      value={exp.employmentType || ""}
                      onChange={(v) =>
                        onChange(
                          items.map((e, i) => (i === idx ? { ...e, employmentType: v } : e))
                        )
                      }
                    />
                  </div>
                ) : (
                  <div className="pl-3.5 border-l-2 border-border space-y-3 pt-1">
                    {(exp.roles || []).map((role, rIdx) => (
                      <div
                        key={rIdx}
                        className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_150px_auto] gap-2 items-start"
                      >
                        <TextField
                          label={`Role ${rIdx + 1} Title`}
                          value={role.title}
                          onChange={(v) =>
                            onChange(
                              items.map((e, i) =>
                                i === idx
                                  ? {
                                      ...e,
                                      roles: (e.roles || []).map((r, j) =>
                                        j === rIdx ? { ...r, title: v } : r
                                      ),
                                    }
                                  : e
                              )
                            )
                          }
                        />
                        <TextField
                          label="Period"
                          value={role.period}
                          onChange={(v) =>
                            onChange(
                              items.map((e, i) =>
                                i === idx
                                  ? {
                                      ...e,
                                      roles: (e.roles || []).map((r, j) =>
                                        j === rIdx ? { ...r, period: v } : r
                                      ),
                                    }
                                  : e
                              )
                            )
                          }
                        />
                        <EmploymentTypeField
                          value={role.employmentType || ""}
                          onChange={(v) =>
                            onChange(
                              items.map((e, i) =>
                                i === idx
                                  ? {
                                      ...e,
                                      roles: (e.roles || []).map((r, j) =>
                                        j === rIdx ? { ...r, employmentType: v } : r
                                      ),
                                    }
                                  : e
                              )
                            )
                          }
                        />
                        <div className="sm:pt-[22px]">
                          <button
                            type="button"
                            onClick={() => {
                              playTactileClick();
                              onChange(
                                items.map((e, i) =>
                                  i === idx
                                    ? {
                                        ...e,
                                        roles: (e.roles || []).filter((_, j) => j !== rIdx),
                                      }
                                    : e
                                )
                              );
                            }}
                            className="p-2 min-h-[38px] rounded-lg border border-border/60 text-muted-foreground hover:text-red-500 hover:border-red-500/40 cursor-pointer"
                            aria-label="Remove nested role"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        playTactileTick();
                        onChange(
                          items.map((e, i) =>
                            i === idx
                              ? {
                                  ...e,
                                  roles: [
                                    ...(e.roles || []),
                                    { title: "", period: "", employmentType: "" },
                                  ],
                                }
                              : e
                          )
                        );
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card/40 hover:bg-card text-xs font-mono text-foreground cursor-pointer"
                    >
                      <Plus size={12} />
                      <span>Add Role</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   4. Projects
   ========================================================================== */
export function ProjectsEditor({
  items,
  onChange,
}: {
  items: Project[];
  onChange: (next: Project[]) => void;
}) {
  return (
    <div>
      <SectionHeader
        title="Projects"
        description="Edit featured projects, descriptions, tech stacks, links, and Curated Peek hover highlights."
        count={items.length}
        addLabel="Add Project"
        onAdd={() =>
          onChange([
            {
              title: "New Project",
              category: "",
              description: "",
              tech: [],
              live: "",
              github: "",
              highlight: { badge: "", note: "" },
            },
            ...items,
          ])
        }
      />

      <div className="space-y-4">
        {items.map((proj, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
            <ItemCardControls
              index={idx}
              total={items.length}
              label={proj.title || `Project ${idx + 1}`}
              onMoveUp={() => onChange(moveArrayItem(items, idx, idx - 1))}
              onMoveDown={() => onChange(moveArrayItem(items, idx, idx + 1))}
              onDelete={() => onChange(items.filter((_, i) => i !== idx))}
            />

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField
                  label="Title"
                  value={proj.title}
                  onChange={(v) =>
                    onChange(items.map((p, i) => (i === idx ? { ...p, title: v } : p)))
                  }
                />
                <TextField
                  label="Category"
                  value={proj.category || ""}
                  placeholder="e.g., Full-Stack AI Application"
                  onChange={(v) =>
                    onChange(items.map((p, i) => (i === idx ? { ...p, category: v } : p)))
                  }
                />
              </div>

              <TextAreaField
                label="Description"
                rows={3}
                value={proj.description}
                onChange={(v) =>
                  onChange(items.map((p, i) => (i === idx ? { ...p, description: v } : p)))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField
                  label="Live URL"
                  type="url"
                  value={proj.live || ""}
                  placeholder="https://..."
                  onChange={(v) =>
                    onChange(items.map((p, i) => (i === idx ? { ...p, live: v } : p)))
                  }
                />
                <TextField
                  label="GitHub URL"
                  type="url"
                  value={proj.github || ""}
                  placeholder="https://github.com/..."
                  onChange={(v) =>
                    onChange(items.map((p, i) => (i === idx ? { ...p, github: v } : p)))
                  }
                />
              </div>

              <TagListEditor
                label="Tech Stack"
                tags={proj.tech}
                placeholder="Add technology and press Enter..."
                onChange={(nextTech) =>
                  onChange(items.map((p, i) => (i === idx ? { ...p, tech: nextTech } : p)))
                }
              />

              <div className="pt-3 border-t border-border/50 space-y-2.5">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Curated Peek Highlight (hover card)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextField
                    label="Badge"
                    value={proj.highlight?.badge || ""}
                    placeholder="e.g., SSE Token Streaming"
                    hint="Optional"
                    onChange={(v) =>
                      onChange(
                        items.map((p, i) =>
                          i === idx
                            ? {
                                ...p,
                                highlight: {
                                  badge: v,
                                  note: p.highlight?.note || "",
                                },
                              }
                            : p
                        )
                      )
                    }
                  />
                  <TextField
                    label="Architecture Note"
                    value={proj.highlight?.note || ""}
                    placeholder="Short technical takeaway shown on hover"
                    hint="Optional"
                    onChange={(v) =>
                      onChange(
                        items.map((p, i) =>
                          i === idx
                            ? {
                                ...p,
                                highlight: {
                                  badge: p.highlight?.badge || "",
                                  note: v,
                                },
                              }
                            : p
                        )
                      )
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   5. Writing / Articles
   ========================================================================== */
export function WritingEditor({
  items,
  onChange,
}: {
  items: Article[];
  onChange: (next: Article[]) => void;
}) {
  return (
    <div>
      <SectionHeader
        title="Writing & Articles"
        description="The top 3 articles display prominently in the Writing section on the homepage."
        count={items.length}
        addLabel="Add Article"
        onAdd={() =>
          onChange([
            {
              title: "",
              publisher: "Medium",
              url: "",
              date: "",
              readTime: "5 min read",
              tag: "",
              description: "",
            },
            ...items,
          ])
        }
      />

      <div className="space-y-4">
        {items.map((art, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
            <ItemCardControls
              index={idx}
              total={items.length}
              label={`${idx < 3 ? "★ " : ""}${art.title || `Article ${idx + 1}`}`}
              onMoveUp={() => onChange(moveArrayItem(items, idx, idx - 1))}
              onMoveDown={() => onChange(moveArrayItem(items, idx, idx + 1))}
              onDelete={() => onChange(items.filter((_, i) => i !== idx))}
            />

            <div className="space-y-3">
              <TextField
                label="Title"
                value={art.title}
                onChange={(v) =>
                  onChange(items.map((a, i) => (i === idx ? { ...a, title: v } : a)))
                }
              />

              <TextField
                label="Article URL"
                type="url"
                value={art.url}
                onChange={(v) =>
                  onChange(items.map((a, i) => (i === idx ? { ...a, url: v } : a)))
                }
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <TextField
                  label="Publisher"
                  value={art.publisher}
                  onChange={(v) =>
                    onChange(items.map((a, i) => (i === idx ? { ...a, publisher: v } : a)))
                  }
                />
                <TextField
                  label="Date"
                  value={art.date || ""}
                  placeholder="Aug 2026"
                  onChange={(v) =>
                    onChange(items.map((a, i) => (i === idx ? { ...a, date: v } : a)))
                  }
                />
                <TextField
                  label="Read Time"
                  value={art.readTime || ""}
                  placeholder="4 min read"
                  onChange={(v) =>
                    onChange(items.map((a, i) => (i === idx ? { ...a, readTime: v } : a)))
                  }
                />
                <TextField
                  label="Tag"
                  value={art.tag || ""}
                  placeholder="AI Engineering"
                  onChange={(v) =>
                    onChange(items.map((a, i) => (i === idx ? { ...a, tag: v } : a)))
                  }
                />
              </div>

              <TextAreaField
                label="Excerpt / Description"
                rows={2}
                value={art.description}
                onChange={(v) =>
                  onChange(items.map((a, i) => (i === idx ? { ...a, description: v } : a)))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   6. Hobbies
   ========================================================================== */
export function HobbiesEditor({
  items,
  onChange,
}: {
  items: Hobby[];
  onChange: (next: Hobby[]) => void;
}) {
  return (
    <div>
      <SectionHeader
        title="Hobbies & Beyond Code"
        description='Keeping the title "Chess" preserves the live Rapid ELO badge and Mate-in-1 puzzle trigger.'
        count={items.length}
        addLabel="Add Hobby"
        onAdd={() => onChange([...items, { title: "", description: "" }])}
      />

      <div className="space-y-4">
        {items.map((hobby, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
            <ItemCardControls
              index={idx}
              total={items.length}
              label={hobby.title || `Hobby ${idx + 1}`}
              onMoveUp={() => onChange(moveArrayItem(items, idx, idx - 1))}
              onMoveDown={() => onChange(moveArrayItem(items, idx, idx + 1))}
              onDelete={() => onChange(items.filter((_, i) => i !== idx))}
            />

            <div className="space-y-3">
              <TextField
                label="Title"
                value={hobby.title}
                onChange={(v) =>
                  onChange(items.map((h, i) => (i === idx ? { ...h, title: v } : h)))
                }
              />
              <TextAreaField
                label="Description"
                rows={2}
                value={hobby.description}
                onChange={(v) =>
                  onChange(items.map((h, i) => (i === idx ? { ...h, description: v } : h)))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   7. Skills & Toolkit
   ========================================================================== */
export function SkillsEditor({
  items,
  onChange,
}: {
  items: SkillCategory[];
  onChange: (next: SkillCategory[]) => void;
}) {
  return (
    <div>
      <SectionHeader
        title="Skills & Toolkit"
        description="Organize your technical stack by category. Skills automatically cross-link to matching projects."
        count={items.length}
        addLabel="Add Category"
        onAdd={() => onChange([...items, { name: "New Category", skills: [] }])}
      />

      <div className="space-y-4">
        {items.map((cat, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
            <ItemCardControls
              index={idx}
              total={items.length}
              label={cat.name || `Category ${idx + 1}`}
              onMoveUp={() => onChange(moveArrayItem(items, idx, idx - 1))}
              onMoveDown={() => onChange(moveArrayItem(items, idx, idx + 1))}
              onDelete={() => onChange(items.filter((_, i) => i !== idx))}
            />

            <div className="space-y-3">
              <TextField
                label="Category Name"
                value={cat.name}
                onChange={(v) =>
                  onChange(items.map((c, i) => (i === idx ? { ...c, name: v } : c)))
                }
              />
              <TagListEditor
                label="Skills"
                tags={cat.skills}
                placeholder="Add skill and press Enter..."
                onChange={(nextSkills) =>
                  onChange(items.map((c, i) => (i === idx ? { ...c, skills: nextSkills } : c)))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   8. Social Links
   ========================================================================== */
export function SocialsEditor({
  items,
  onChange,
}: {
  items: SocialLink[];
  onChange: (next: SocialLink[]) => void;
}) {
  return (
    <div>
      <SectionHeader
        title="Social Links"
        description="Links rendered in the Contact section list."
        count={items.length}
        addLabel="Add Link"
        onAdd={() =>
          onChange([...items, { label: "", handle: "", href: "", icon: "github" }])
        }
      />

      <div className="space-y-4">
        {items.map((link, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/20">
            <ItemCardControls
              index={idx}
              total={items.length}
              label={link.label || `Link ${idx + 1}`}
              onMoveUp={() => onChange(moveArrayItem(items, idx, idx - 1))}
              onMoveDown={() => onChange(moveArrayItem(items, idx, idx + 1))}
              onDelete={() => onChange(items.filter((_, i) => i !== idx))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextField
                label="Label"
                value={link.label}
                onChange={(v) =>
                  onChange(items.map((l, i) => (i === idx ? { ...l, label: v } : l)))
                }
              />
              <div>
                <FieldLabel label="Icon" />
                <select
                  value={SOCIAL_ICONS.includes(link.icon) ? link.icon : "github"}
                  onChange={(e) =>
                    onChange(
                      items.map((l, i) => (i === idx ? { ...l, icon: e.target.value } : l))
                    )
                  }
                  className={inputBaseClass}
                >
                  {SOCIAL_ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
              <TextField
                label="Display Handle"
                value={link.handle}
                onChange={(v) =>
                  onChange(items.map((l, i) => (i === idx ? { ...l, handle: v } : l)))
                }
              />
              <TextField
                label="URL / mailto"
                value={link.href}
                onChange={(v) =>
                  onChange(items.map((l, i) => (i === idx ? { ...l, href: v } : l)))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
