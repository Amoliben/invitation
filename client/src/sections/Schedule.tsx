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
    <div className="relative mt-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full rounded-xl border border-accent/60 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-primary transition-all duration-300 hover:border-accent hover:bg-accent/10 sm:rounded-2xl sm:py-4"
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
              className="block border-b border-border/50 px-5 py-3.5 text-sm text-foreground transition-colors last:border-0 hover:bg-secondary sm:text-base"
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
      <Reveal>
        {/* Date card — full-width, prominent, centered above the timeline */}
        <div className="relative mx-auto mb-8 flex max-w-sm flex-col items-center justify-center overflow-hidden rounded-2xl bg-navy px-6 py-10 text-center text-cream shadow-elegant sm:mb-10 sm:rounded-3xl sm:py-12">
          {c.images.scheduleBackdrop && (
            <Img src={c.images.scheduleBackdrop} sizes="640px" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover blur-sm" />
          )}
          <div className="grain absolute inset-0 bg-linear-to-b from-navy/60 to-navy/95" aria-hidden="true" />
          <div className="keyline-frame absolute inset-3 rounded-xl" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow-caps text-tan">{d.weekday}</p>
            <p className="my-3 text-gold font-display text-7xl font-semibold leading-none sm:text-9xl">{d.day}</p>
            <p className="eyebrow-caps text-tan">{d.monthYear}</p>
          </div>
        </div>

        {/* Timeline events — single column, full width */}
        <div className="relative mx-auto max-w-2xl">
          {/* Spine */}
          <div className="absolute left-5 top-0 h-full w-px bg-gradient-to-b from-accent/60 via-accent/30 to-transparent sm:left-6" aria-hidden="true" />

          <div className="flex flex-col gap-0">
            {c.schedule.map((item, i) => (
              <div key={i} className="relative pl-14 pb-8 sm:pl-16 sm:pb-10">
                {/* Spine dot */}
                <span className="absolute left-[13px] top-1 flex size-5 items-center justify-center rounded-full border border-accent bg-secondary sm:left-[14px]" aria-hidden="true">
                  <span className="size-1.5 rotate-45 bg-accent" />
                </span>
                <div className="rounded-xl bg-card p-4 shadow-soft transition-shadow duration-500 hover:shadow-elegant sm:rounded-2xl sm:p-6">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display text-xl font-medium text-primary sm:text-2xl">{tl(item.title)}</h3>
                    {hasText(item.time) && (
                      <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-xs font-semibold tracking-wide text-accent">
                        {tl(item.time)}
                      </span>
                    )}
                  </div>
                  {hasText(item.desc) && <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">{tl(item.desc)}</p>}
                </div>
              </div>
            ))}
          </div>
          <AddToCalendar />
        </div>
      </Reveal>
    </Section>
  );
}
