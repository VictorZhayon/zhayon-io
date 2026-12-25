import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { playTactileClick, playTactileTick } from "@/lib/sound";

export const inputBaseClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-foreground/40 focus:border-foreground/40 transition-colors";

export function FieldLabel({
  label,
  hint,
  htmlFor,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label
        htmlFor={htmlFor}
        className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
      >
        {label}
      </label>
      {hint && <span className="font-mono text-[10px] text-muted-foreground/70">{hint}</span>}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: "text" | "email" | "url";
}) {
  return (
    <div>
      <FieldLabel label={label} hint={hint} />
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputBaseClass}
      />
    </div>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
}) {
  return (
    <div>
      <FieldLabel label={label} hint={hint} />
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputBaseClass} resize-y leading-relaxed`}
      />
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  count,
  onAdd,
  addLabel,
}: {
  title: string;
  description: string;
  count?: number;
  onAdd?: () => void;
  addLabel?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-border/70">
      <div>
        <div className="flex items-center gap-2.5">
          <h2 className="font-serif text-2xl sm:text-3xl font-light text-foreground tracking-tight">
            {title}
          </h2>
          {typeof count === "number" && (
            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-border/70 bg-card/50 text-muted-foreground">
              {count}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">{description}</p>
      </div>

      {onAdd && (
        <button
          type="button"
          onClick={() => {
            playTactileTick();
            onAdd();
          }}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shrink-0"
        >
          <Plus size={14} />
          <span>{addLabel || "Add Item"}</span>
        </button>
      )}
    </div>
  );
}

export function ItemCardControls({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onDelete,
  label,
}: {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  label?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border/50">
      <span className="font-mono text-[11px] text-muted-foreground truncate">
        {label || `#${index + 1}`}
      </span>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => {
            playTactileTick();
            onMoveUp();
          }}
          title="Move up"
          aria-label="Move item up"
          className="p-1.5 rounded-md border border-border/60 text-muted-foreground hover:text-foreground hover:bg-card disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ArrowUp size={13} />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => {
            playTactileTick();
            onMoveDown();
          }}
          title="Move down"
          aria-label="Move item down"
          className="p-1.5 rounded-md border border-border/60 text-muted-foreground hover:text-foreground hover:bg-card disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ArrowDown size={13} />
        </button>
        <button
          type="button"
          onClick={() => {
            playTactileClick();
            onDelete();
          }}
          title="Remove"
          aria-label="Remove item"
          className="p-1.5 rounded-md border border-border/60 text-muted-foreground hover:text-red-500 hover:border-red-500/40 hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export function TagListEditor({
  label,
  tags,
  onChange,
  placeholder = "Add item and press Enter...",
}: {
  label: string;
  tags: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    playTactileTick();
    if (!tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setDraft("");
  };

  const removeTag = (idx: number) => {
    playTactileClick();
    onChange(tags.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <FieldLabel label={label} hint={`${tags.length} items`} />
      <div className="flex flex-wrap gap-1.5 mb-2">
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded-md bg-card/70 border border-border/60 text-foreground"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(idx)}
              aria-label={`Remove ${tag}`}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X size={11} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder}
          className={inputBaseClass}
        />
        <button
          type="button"
          onClick={addTag}
          className="px-3 py-2 rounded-lg border border-border bg-card/40 hover:bg-card text-xs font-medium text-foreground transition-colors cursor-pointer shrink-0"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export function moveArrayItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}
