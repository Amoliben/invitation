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

      {/* Split: map left, location list right */}
      <Reveal className="grid gap-5 md:grid-cols-[1.25fr_1fr] md:gap-6">
        {placeQuery(active) && (
          <div className="relative order-2 h-72 overflow-hidden rounded-2xl border border-accent/30 bg-card shadow-elegant sm:h-96 md:order-1 xl:h-[32rem]">
            <iframe
              key={active.id}
              title={`${t("Map")}: ${tl(active.label)}`}
              src={mapEmbedUrl(placeQuery(active))}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 block h-full w-full border-0"
            />
            {/* Corner ribbon label of active location */}
            <span className="absolute bottom-3 left-3 rounded-full bg-navy/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-tan backdrop-blur-sm">
              {tl(active.label)}
            </span>
          </div>
        )}

        <div className={cx("flex order-1 flex-col gap-4 md:order-2", located.length > 1 && "lg:justify-center")}>
          {located.map((l) => (
            <div
              key={l.id}
              onMouseEnter={() => setActiveId(l.id)}
              className={cx(
                "stationery flex flex-col items-start rounded-2xl bg-card px-6 py-5 text-left shadow-soft transition-all duration-500",
                l.id === active.id ? "border-accent shadow-elegant" : "border-accent/35",
              )}
            >
              <button type="button" onClick={() => setActiveId(l.id)} className="inline-flex min-h-11 items-center gap-2 font-display text-xl font-medium text-primary sm:text-2xl">
                <PinIcon size={18} className="text-accent" /> {tl(l.label)}
              </button>
              {hasText(l.address) && <p className="mt-1 whitespace-pre-line break-words text-sm text-muted-foreground">{tl(l.address)}</p>}
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={directionsUrl(l)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn-gold inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-accent-foreground"
                >
                  <DirectionsIcon size={16} /> {t("Get directions")}
                </a>
                <a
                  href={mapOpenUrl(l)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-11 items-center rounded-full border border-accent/70 px-5 text-sm font-semibold text-primary transition-all duration-300 hover:border-accent hover:bg-accent/10"
                >
                  {t("View on map")}
                </a>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
