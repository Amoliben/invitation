import type { ReactNode } from "react";
import { ids } from "../config/nav";
import { directionsUrl, isMappable } from "../lib/maps";
import { useContent } from "../lib/content";
import { localDate } from "../lib/calendar";
import { usePrefs } from "../lib/prefs";
import { DirectionsIcon } from "../components/icons";
import { Reveal, Section, SectionTitle } from "../components/ui";
import { hasText } from "../lib/text";

function DetailRow({
  n,
  label,
  title,
  sub,
  children,
}: {
  n: number;
  label: string;
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <div className="group relative grid grid-cols-[auto_1fr] items-start gap-5 border-b border-accent/25 pb-8 pt-8 first:border-t sm:gap-8 sm:pb-10 sm:pt-10">
      {/* Big editorial numeral */}
      <span
        className="select-none font-display text-5xl font-semibold leading-none text-transparent sm:text-7xl"
        style={{ WebkitTextStroke: "1.2px oklch(60% 0.1 72 / 0.55)" }}
        aria-hidden="true"
      >
        {String(n).padStart(2, "0")}
      </span>
      <div className="min-w-0 text-left">
        <p className="eyebrow-caps text-accent">{label}</p>
        <h3 className="mt-2 font-display text-2xl font-medium leading-snug text-primary sm:text-3xl">{title}</h3>
        {sub && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">{sub}</p>}
        {children}
      </div>
      {/* Gold marker sweep on hover */}
      <span className="absolute bottom-0 left-0 h-px w-0 bg-accent transition-all duration-700 group-hover:w-full" aria-hidden="true" />
    </div>
  );
}

/** Key wedding facts as an editorial numbered list. Rows with no content are left out. */
export function Details() {
  const c = useContent();
  const { t, tl, lang } = usePrefs();
  const d = c.details;
  const parts = localDate(c, lang);
  const firstLocation = c.locations.find(isMappable);
  const address = tl(d.address) || tl(firstLocation?.address) || tl(c.invitation.city);

  const rows: ReactNode[] = [
    <DetailRow key="date" n={1} label={t("The Date")} title={tl(c.event.dateLabel)} sub={parts.weekday} />,
    <DetailRow key="ceremony" n={2} label={t("Ceremony")} title={tl(c.invitation.time)} sub={tl(c.invitation.venue)} />,
  ];
  if (hasText(d.receptionTime) || hasText(d.receptionVenue)) {
    rows.push(
      <DetailRow key="reception" n={3} label={t("Reception")} title={tl(d.receptionTime) || t("Reception")} sub={tl(d.receptionVenue)} />,
    );
  }
  if (address) {
    rows.push(
      <DetailRow key="venue" n={rows.length + 1} label={t("Address")} title={address}>
        {firstLocation && (
          <a
            href={directionsUrl(firstLocation)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/70 px-5 text-sm font-semibold text-primary transition-all duration-300 hover:border-accent hover:bg-accent/10"
          >
            <DirectionsIcon size={16} /> {t("Get directions")}
          </a>
        )}
      </DetailRow>,
    );
  }
  if (hasText(d.notes)) {
    rows.push(<DetailRow key="notes" n={rows.length + 1} label={t("Good to know")} title={t("Additional information")} sub={tl(d.notes)} />);
  }

  return (
    <Section id={ids.details} width="4xl">
      <SectionTitle eyebrow="When & where" title="Wedding Details" subtitle="Everything you need to know to celebrate with us." />
      <Reveal className="mx-auto">{rows}</Reveal>
    </Section>
  );
}
