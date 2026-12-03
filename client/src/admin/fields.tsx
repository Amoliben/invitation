/** Reusable editors for the content form. */
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { L, MediaKind } from "../../../shared/content.ts";
import { MediaPicker, MediaThumb } from "./MediaPicker";
import { Btn, Field, Input, Textarea } from "./ui";

/** English, Amharic and Afaan Oromoo side by side. Empty translations fall back to English on the site. */
export function LField({ label, value, onChange, multiline = false, hint }: { label: string; value: L; onChange: (v: L) => void; multiline?: boolean; hint?: string }) {
  const Comp = multiline ? Textarea : Input;
  const langs = [
    { key: "en", tag: "EN", placeholder: "English", name: "English" },
    { key: "am", tag: "አ", placeholder: "አማርኛ", name: "Amharic" },
    { key: "om", tag: "O", placeholder: "Afaan Oromoo", name: "Oromoo" },
  ] as const;
  return (
    <div>
      <span className="mb-2 block text-sm font-medium text-foreground">{label}</span>
      <div className="grid gap-3 md:grid-cols-3">
        {langs.map((l) => (
          <div key={l.key} className="relative">
            <Comp value={value[l.key] ?? ""} onChange={(e) => onChange({ ...value, [l.key]: e.target.value })} placeholder={l.placeholder} lang={l.key} className="pr-12" aria-label={`${label} (${l.name})`} />
            <span className="pointer-events-none absolute right-3 top-3 rounded bg-secondary px-2 py-0.5 text-xs font-bold text-muted-foreground">{l.tag}</span>
          </div>
        ))}
      </div>
      {hint && <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">{hint}</span>}
    </div>
  );
}

/** Pick a single image/video/audio file from the library, or paste a URL. */
export function MediaField({ label, value, onChange, kind = "image", hint }: { label: string; value: string; onChange: (url: string) => void; kind?: MediaKind; hint?: string }) {
  const [picking, setPicking] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-border bg-secondary">
          {value ? <MediaThumb url={value} kind={kind} className="h-full w-full" /> : <div className="grid h-full place-items-center text-xs text-muted-foreground">Empty</div>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="/uploads/… or https://…" />
          <div className="flex flex-wrap gap-2">
            <Btn size="sm" variant="secondary" onClick={() => setPicking(true)}>📁 Choose from library</Btn>
            {value && <Btn size="sm" variant="ghost" onClick={() => onChange("")}>Clear</Btn>}
          </div>
          {kind === "audio" && value && <audio src={value} controls className="h-9 w-full" />}
        </div>
      </div>
      {picking && <MediaPicker kind={kind} onPick={([m]) => onChange(m.url)} onClose={() => setPicking(false)} />}
    </Field>
  );
}

/** Editable list with add / remove / reorder. */
export function ListEditor<T>({
  items,
  onChange,
  create,
  render,
  itemLabel,
  addLabel = "Add item",
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  render: (item: T, update: (next: T) => void, index: number) => ReactNode;
  itemLabel: (item: T, index: number) => string;
  addLabel?: string;
}) {
  const move = (i: number, d: number) => {
    const next = [...items];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="relative">
          <details open={items.length <= 3} className="group overflow-hidden rounded-lg border border-border bg-background shadow-sm">
            {/* Tapping the title opens/closes the item; the action buttons sit beside it, not inside it. */}
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-2 pl-4 pr-40 font-medium transition-colors hover:bg-secondary/50 sm:pr-32">
              <span className="text-muted-foreground transition-transform group-open:rotate-90" aria-hidden="true">▸</span>
              <span className="min-w-0 flex-1 truncate text-sm">{itemLabel(item, i) || `Item ${i + 1}`}</span>
            </summary>
            <div className="space-y-5 border-t border-border bg-card p-4">{render(item, (next) => onChange(items.map((x, j) => (j === i ? next : x))), i)}</div>
          </details>
          <div className="absolute right-1 top-1 flex items-center rounded-lg bg-background/80 backdrop-blur">
            <Btn size="sm" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">
              <ChevronUp size={18} aria-hidden="true" />
            </Btn>
            <Btn size="sm" variant="ghost" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">
              <ChevronDown size={18} aria-hidden="true" />
            </Btn>
            <Btn
              size="sm"
              variant="ghost"
              className="text-destructive hover:bg-destructive/10"
              aria-label="Remove"
              onClick={() => {
                if (confirm("Remove this item?")) onChange(items.filter((_, j) => j !== i));
              }}
            >
              <Trash2 size={17} aria-hidden="true" />
            </Btn>
          </div>
        </div>
      ))}
      <Btn variant="secondary" onClick={() => onChange([...items, create()])}>
        + {addLabel}
      </Btn>
    </div>
  );
}

export const emptyL = (): L => ({ en: "", am: "", om: "" });
