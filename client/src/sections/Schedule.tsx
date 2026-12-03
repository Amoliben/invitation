import { useState } from "react";
import { ids } from "../config/nav";
import { calendarLinks, localDate } from "../lib/calendar";
import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { Img } from "../components/Img";
import { Reveal, Section, SectionTitle } from "../components/ui";
import { hasText } from "../lib/text";

function AddToCalendar() {
  const c = useContent();
  const { t } = usePrefs();
  const [open, setOpen] = useState(false);
  const links = calendarLinks(c);
  const items = [
    { label: "Google Calendar", href: links.google, download: false },
    { label: "Apple Calendar", href: links.apple, download: true },
    { label: "Outlook", href: links.outlook, download: false },
  ];
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full rounded-xl border border-accent/70 bg-card py-3 text-sm font-semibold uppercase tracking-[0.15em] text-primary transition-all duration-300 hover:border-accent hover:bg-accent/10 sm:rounded-2xl sm:py-4"
        aria-expanded={open}
        aria-haspopup="true"
      >
        {t("Add to Calendar")}
      </button>
      {open && (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-border bg-popover shadow-elegant sm:rounded-2xl">
          {items.map((i) => (
            <a
              key={i.label}
              href={i.href}
              onClick={() => setOpen(false)}
              {...(i.download ? { download: "wedding.ics" } : { target: "_blank", rel: "noreferrer" })}
              className="block border-b border-border/50 px-4 py-3 text-sm text-foreground transition-colors last:border-0 hover:bg-secondary sm:px-5 sm:text-base"
            >
              {i.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function Schedule() {
  const c = useContent();
  const { tl, lang } = usePrefs();
  const d = localDate(c, lang);
  return (
    <Section id={ids.schedule} tone="muted" width="5xl">
      <SectionTitle eyebrow="Save the date" title="Event Schedule" subtitle="Add it to your calendar so you don't miss a moment." />
      <Reveal className="grid items-stretch gap-5 md:grid-cols-[1fr_1.1fr] md:gap-8">
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-navy px-6 py-10 text-center text-cream shadow-elegant sm:rounded-3xl sm:p-12">
          {c.images.scheduleBackdrop && (
            <Img src={c.images.scheduleBackdrop} sizes="640px" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover blur-md" />
          )}
          <div className="grain absolute inset-0 bg-linear-to-b from-navy/55 to-navy/92" aria-hidden="true" />
          <div className="keyline-frame absolute inset-3 rounded-xl sm:inset-4" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow-caps text-tan">{d.weekday}</p>
            <p className="my-3 font-display text-6xl font-semibold leading-none text-gold sm:my-4 sm:text-8xl">{d.day}</p>
            <p className="eyebrow-caps text-tan">{d.monthYear}</p>
          </div>
        </div>

        <div className="relative flex flex-col gap-3">
          <div className="absolute left-[22px] top-8 bottom-8 hidden w-px bg-gradient-to-b from-accent/50 via-accent/25 to-transparent md:block" aria-hidden="true" />
          {c.schedule.map((item, i) => (
            <div key={i} className="relative flex items-start gap-4 rounded-xl bg-card p-4 shadow-soft transition-all duration-500 hover:shadow-elegant sm:gap-5 sm:rounded-2xl sm:p-6">
              <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full border border-accent/50 bg-secondary font-display text-sm font-semibold text-accent sm:size-10" aria-hidden="true">
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-display text-lg font-medium text-primary sm:text-2xl">{tl(item.title)}</h3>
                  {hasText(item.time) && <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-accent sm:px-3 sm:text-sm">{tl(item.time)}</span>}
                </div>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">{tl(item.desc)}</p>
              </div>
            </div>
          ))}
          <AddToCalendar />
        </div>
      </Reveal>
    </Section>
  );
}
