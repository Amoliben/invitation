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
        className="flex w-full items-center justify-center rounded-xl border border-accent bg-accent/10 py-3 text-sm font-semibold text-primary transition-colors hover:bg-accent/20 sm:rounded-2xl sm:py-4 sm:text-base"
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
      <Reveal className="grid items-stretch gap-4 md:grid-cols-[1fr_1.1fr] md:gap-6">
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-navy px-6 py-8 text-center text-cream shadow-elegant sm:rounded-3xl sm:p-10">
          {c.images.scheduleBackdrop && (
            <Img src={c.images.scheduleBackdrop} sizes="640px" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover blur-md" />
          )}
          <div className="absolute inset-0 bg-linear-to-b from-navy/55 to-navy/90" aria-hidden="true" />
          <div className="relative">
            <p className="text-xs uppercase tracking-[0.2em] text-tan sm:text-sm sm:tracking-[0.3em]">{d.weekday}</p>
            <p className="my-1.5 font-display text-5xl font-semibold leading-none text-white sm:my-3 sm:text-8xl">{d.day}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-tan sm:text-sm sm:tracking-[0.3em]">{d.monthYear}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:gap-5">
          {c.schedule.map((item, i) => (
            <div key={i} className="flex items-start gap-3 rounded-xl bg-card p-4 shadow-soft sm:gap-4 sm:rounded-2xl sm:p-6">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground sm:size-9 sm:text-sm" aria-hidden="true">
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 sm:gap-x-3">
                  <h3 className="text-base font-medium text-primary sm:text-2xl">{tl(item.title)}</h3>
                  {hasText(item.time) && <span className="rounded-full bg-accent/20 px-2.5 py-0.5 text-xs font-semibold text-primary sm:px-3 sm:text-sm">{tl(item.time)}</span>}
                </div>
                <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground sm:text-base">{tl(item.desc)}</p>
              </div>
            </div>
          ))}
          <AddToCalendar />
        </div>
      </Reveal>
    </Section>
  );
}
