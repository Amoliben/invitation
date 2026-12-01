import { useState } from "react";
import { ids } from "../config/nav";
import { directionsUrl, isMappable, mapEmbedUrl, mapOpenUrl, placeQuery } from "../lib/maps";
import { useContent } from "../lib/content";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { DirectionsIcon, PinIcon } from "../components/icons";
import { Reveal, Section, SectionTitle } from "../components/ui";
import { hasText } from "../lib/text";


export function Locations() {
  const c = useContent();
  const { t, tl } = usePrefs();
  const [activeId, setActiveId] = useState(c.locations[0]?.id);
  const located = c.locations.filter(isMappable);
  const active = located.find((l) => l.id === activeId) ?? located[0];
  if (!active) return null;

  return (
    <Section id={ids.location} width="5xl">
      <SectionTitle eyebrow="Find your way" title="Locations" subtitle="Tap a place to open it in Maps." />
      {placeQuery(active) && (
        <Reveal className="relative mx-auto h-64 max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-elegant sm:h-96 sm:rounded-3xl xl:h-[30rem] xl:max-w-5xl">
          <iframe key={active.id} title={`${t("Map")}: ${tl(active.label)}`} src={mapEmbedUrl(placeQuery(active))} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 block h-full w-full border-0" />
        </Reveal>
      )}
      <Reveal className={cx("mx-auto mt-4 grid max-w-3xl gap-3 xl:max-w-5xl sm:mt-6 sm:gap-5", located.length > 1 && "sm:grid-cols-2")}>
        {located.map((l) => (
          <div
            key={l.id}
            onMouseEnter={() => setActiveId(l.id)}
            className={cx(
              "flex flex-col items-center rounded-2xl border bg-card px-5 py-5 text-center shadow-soft transition-colors sm:py-6",
              l.id === active.id ? "border-accent" : "border-accent/40",
            )}
          >
            <button type="button" onClick={() => setActiveId(l.id)} className="inline-flex min-h-11 items-center gap-2 text-lg font-medium text-primary sm:text-xl">
              <PinIcon size={18} className="text-accent" /> {tl(l.label)}
            </button>
            {hasText(l.address) && <p className="mt-1 whitespace-pre-line break-words text-sm text-muted-foreground">{tl(l.address)}</p>}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <a
                href={directionsUrl(l)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <DirectionsIcon size={16} /> {t("Get directions")}
              </a>
              <a
                href={mapOpenUrl(l)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center rounded-full border border-accent px-5 text-sm font-semibold text-primary transition-colors hover:bg-accent/10"
              >
                {t("View on map")}
              </a>
            </div>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
