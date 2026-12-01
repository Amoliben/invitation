import type { ReactNode } from "react";
import { ids } from "../config/nav";
import { directionsUrl, isMappable } from "../lib/maps";
import { useContent } from "../lib/content";
import { localDate } from "../lib/calendar";
import { usePrefs } from "../lib/prefs";
import { CalendarIcon, ChurchIcon, DirectionsIcon, InfoIcon, PartyIcon, PinIcon } from "../components/icons";
import { Reveal, Section, SectionTitle } from "../components/ui";
import { hasText } from "../lib/text";

function DetailCard({ icon, label, title, sub, children }: { icon: ReactNode; label: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center rounded-2xl border border-accent/25 bg-card px-5 py-7 text-center shadow-soft transition-transform duration-500 hover:-translate-y-1 sm:rounded-3xl sm:px-6 sm:py-9">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-accent/12 text-accent ring-1 ring-accent/30">{icon}</span>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">{label}</p>
      <h3 className="mt-2 text-2xl font-medium leading-snug text-primary sm:text-[1.65rem]">{title}</h3>
      {sub && <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">{sub}</p>}
      {children}
    </div>
  );
}

/** Key wedding facts as cards. Cards with no content are left out. */
export function Details() {
  const c = useContent();
  const { t, tl, lang } = usePrefs();
  const d = c.details;
  const parts = localDate(c, lang);
  const firstLocation = c.locations.find(isMappable);
  const address = tl(d.address) || tl(firstLocation?.address) || tl(c.invitation.city);

  const cards: ReactNode[] = [
    <DetailCard
      key="date"
      icon={<CalendarIcon size={24} />}
      label={t("The Date")}
      title={tl(c.event.dateLabel)}
      sub={parts.weekday}
    />,
    <DetailCard key="ceremony" icon={<ChurchIcon size={24} />} label={t("Ceremony")} title={tl(c.invitation.time)} sub={tl(c.invitation.venue)} />,
  ];
  if (hasText(d.receptionTime) || hasText(d.receptionVenue)) {
    cards.push(<DetailCard key="reception" icon={<PartyIcon size={24} />} label={t("Reception")} title={tl(d.receptionTime)} sub={tl(d.receptionVenue)} />);
  }
  if (address) {
    cards.push(
      <DetailCard key="venue" icon={<PinIcon size={24} />} label={t("Address")} title={address}>
        {firstLocation && (
          <a
            href={directionsUrl(firstLocation)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-accent px-5 text-sm font-semibold text-primary transition-colors hover:bg-accent/10"
          >
            <DirectionsIcon size={16} /> {t("Get directions")}
          </a>
        )}
      </DetailCard>,
    );
  }
  if (hasText(d.notes)) cards.push(<DetailCard key="notes" icon={<InfoIcon size={24} />} label={t("Good to know")} title={t("Additional information")} sub={tl(d.notes)} />);

  return (
    <Section id={ids.details} tone="muted" width="6xl">
      <SectionTitle eyebrow="When & where" title="Wedding Details" subtitle="Everything you need to know to celebrate with us." />
      <Reveal className={`mx-auto flex flex-wrap justify-center gap-4 sm:gap-6 ${cards.length >= 3 ? "" : "max-w-3xl"}`}>
        {cards.map((card, i) => (
          <div key={i} className={`w-full sm:w-[calc(50%-0.75rem)] ${cards.length >= 3 ? "lg:w-[calc(33.333%-1rem)]" : ""}`}>
            {card}
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
