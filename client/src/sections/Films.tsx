import { useCallback, useState } from "react";
import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { PlayIcon } from "../components/icons";
import { Img } from "../components/Img";
import { Modal } from "../components/Modal";
import { Reveal, Section, SectionTitle } from "../components/ui";
import { hasText } from "../lib/text";

export function Films() {
  const c = useContent();
  const { t, tl } = usePrefs();
  const [playing, setPlaying] = useState<number | null>(null);
  const close = useCallback(() => setPlaying(null), []);
  const films = c.films.filter((f) => f.src);
  if (films.length === 0) return null;
  const film = playing !== null ? films[playing] : null;

  return (
    <Section id={ids.films} tone="dark" width="5xl">
      <SectionTitle eyebrow="In motion" title="Our Films" subtitle="Some moments are best remembered in motion. Press play and relive them with us." light />
      <Reveal className={cx("mx-auto grid gap-6", films.length === 1 ? "max-w-3xl" : "max-w-5xl md:grid-cols-2")}>
        {films.map((f, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPlaying(i)}
            className="group relative block w-full overflow-hidden rounded-3xl bg-black shadow-elegant ring-1 ring-cream/10 transition-shadow duration-500 hover:ring-tan/40"
            aria-label={`${t("Play")}: ${tl(f.title)}`}
          >
            {f.poster ? (
              <Img src={f.poster} sizes="(min-width: 768px) 768px, 100vw" alt="" className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <video src={`${f.src}#t=0.5`} muted playsInline preload="metadata" className="aspect-video w-full object-cover" />
            )}
            <span className="absolute inset-0 bg-navy/40 transition-colors duration-500 group-hover:bg-navy/25" aria-hidden="true" />
            <span className="keyline-frame absolute inset-3 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 sm:gap-4">
              <span className="btn-gold grid h-14 w-14 place-items-center rounded-full text-accent-foreground transition-transform duration-500 group-hover:scale-110 sm:h-16 sm:w-16">
                <PlayIcon size={22} />
              </span>
              <span className="font-display text-xl font-medium text-cream sm:text-2xl">{tl(f.title)}</span>
              {hasText(f.label) && <span className="eyebrow-caps text-cream/70">{tl(f.label)}</span>}
            </span>
          </button>
        ))}
      </Reveal>
      {film && (
        <Modal label={t("Video player")} onClose={close} overlayClassName="bg-black/85">
          <div className="aspect-video w-full max-w-4xl overflow-hidden rounded-2xl bg-black shadow-elegant">
            <video className="h-full w-full" src={film.src} poster={film.poster || undefined} controls autoPlay playsInline preload="metadata" />
          </div>
        </Modal>
      )}
    </Section>
  );
}
