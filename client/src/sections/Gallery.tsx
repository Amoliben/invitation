import { useCallback, useRef, useState } from "react";
import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { PlayIcon, ZoomIcon } from "../components/icons";
import { Img } from "../components/Img";
import { Lightbox } from "../components/Lightbox";
import { pillClass, Reveal, Section, SectionTitle } from "../components/ui";

export function Gallery() {
  const c = useContent();
  const { t } = usePrefs();
  const [active, setActive] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setActive(null), []);

  const items = c.gallery;
  if (items.length === 0) return null;
  const shown = expanded ? items : items.slice(0, c.galleryPreviewCount);
  const canExpand = items.length > c.galleryPreviewCount;
  const alt = (i: number) => `${t("Wedding photo")} ${i + 1}`;

  const toggle = () => {
    setExpanded((e) => !e);
    if (expanded) top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Section id={ids.gallery} width="full">
      <div ref={top} className="scroll-mt-20">
        <SectionTitle eyebrow="Captured moments" title="Our Gallery" subtitle="A collection of memories, frozen in time and forever cherished." />
      </div>
      <Reveal className="columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4 2xl:columns-5">
        {shown.map((item, i) => (
          <button
            key={item.url}
            type="button"
            onClick={() => setActive(i)}
            className="group relative mb-3 block min-h-28 w-full break-inside-avoid overflow-hidden rounded-xl bg-secondary/50 shadow-soft transition-shadow duration-500 hover:shadow-elegant sm:mb-4 sm:rounded-2xl"
            aria-label={`${t("Open image")}: ${alt(i)}`}
          >
            {item.kind === "video" ? (
              <video src={`${item.url}#t=0.5`} muted playsInline preload="metadata" className="block h-auto w-full" />
            ) : (
              <Img src={item.url} sizes="(min-width: 1536px) 20vw, (min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" alt={alt(i)} className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.06]" />
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-navy/0 transition-all duration-500 group-hover:bg-navy/35" aria-hidden="true">
              {item.kind === "video" ? (
                <span className="grid h-12 w-12 scale-75 place-items-center rounded-full bg-cream/90 text-navy opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
                  <PlayIcon size={20} />
                </span>
              ) : (
                <span className="grid scale-75 place-items-center rounded-full p-2 text-cream opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
                  <ZoomIcon size={30} />
                </span>
              )}
            </span>
          </button>
        ))}
      </Reveal>
      {canExpand && (
        <div className="mt-8 flex justify-center sm:mt-10">
          <button type="button" onClick={toggle} aria-expanded={expanded} className={pillClass}>
            {expanded ? t("Show less") : `${t("See all photos")} (${items.length})`}
          </button>
        </div>
      )}
      {active !== null && <Lightbox items={items} index={active} onIndexChange={setActive} onClose={close} alt={alt} />}
    </Section>
  );
}

/** Auto-scrolling strip of gallery photos. */
export function PhotoMarquee() {
  const c = useContent();
  const { t } = usePrefs();
  const photos = c.gallery.filter((g) => g.kind === "image");
  if (photos.length === 0) return null;
  return (
    <section className="marquee-paused overflow-hidden bg-secondary/50 py-10 sm:py-14" aria-label={t("Photo marquee")}>
      <div className="flex w-max animate-marquee" style={{ "--marquee-duration": `${Math.max(photos.length * 3, 30)}s` } as React.CSSProperties}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex gap-3 pr-3 sm:gap-4 sm:pr-4" aria-hidden={copy === 1 || undefined}>
            {photos.map((p, i) => (
              <Img key={i} src={p.url} sizes="384px" alt="" draggable={false} className="h-40 w-60 shrink-0 rounded-2xl object-cover shadow-soft sm:h-64 sm:w-96" />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
