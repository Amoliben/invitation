import { useId, useState } from "react";
import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { ChevronDownIcon } from "../components/icons";
import { Reveal, Section, SectionTitle } from "../components/ui";
import { hasText } from "../lib/text";

function Item({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-accent/20 last:border-0">
      <h3 className="font-body">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="group flex w-full items-center justify-between gap-4 py-5 text-left font-display text-lg font-medium text-primary transition-colors hover:text-accent sm:text-xl"
        >
          <span className="flex items-baseline gap-3">
            <span className="text-sm text-accent/70" aria-hidden="true">{open ? "◆" : "◇"}</span>
            {q}
          </span>
          <ChevronDownIcon size={20} className={cx("shrink-0 text-accent transition-transform duration-300", open && "rotate-180")} />
        </button>
      </h3>
      <div id={id} role="region" className={cx("grid transition-[grid-template-rows] duration-400 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <p className="whitespace-pre-line pb-5 pl-6 text-sm leading-relaxed text-muted-foreground sm:text-base">{a}</p>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const c = useContent();
  const { tl } = usePrefs();
  const items = c.faq.filter((f) => hasText(f.q) && hasText(f.a));
  if (items.length === 0) return null;
  return (
    <Section id={ids.faq} tone="muted" width="5xl">
      <div className="grid gap-10 md:grid-cols-[1fr_1.3fr] md:gap-14">
        {/* Sticky intro column */}
        <div className="md:sticky md:top-24 md:self-start">
          <SectionTitle
            eyebrow="Good to know"
            title="Questions & Answers"
            subtitle="If you're wondering about something, it's probably answered here."
          />
        </div>
        <Reveal className="stationery rounded-3xl bg-card px-6 shadow-soft sm:px-9">
          {items.map((f, i) => (
            <Item key={i} q={tl(f.q)} a={tl(f.a)} />
          ))}
        </Reveal>
      </div>
    </Section>
  );
}
