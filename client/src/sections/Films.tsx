import { useCallback, useState } from "react";
import { ids } from "../config/nav";
import { useContent } from "../lib/content";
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
      {/* Stacked cinematic rows: each film is a wide band with offset caption card */}
      <div className="mx-auto flex max-w-4xl flex-col gap-10">
        {films.map((f, i) => (
          <Reveal key={i} className="group relative">
            <button
              type="button"
              onClick={() => setPlaying(i)}
              className="relative block w-full overflow-hidden rounded-2xl bg-black shadow-elegant"
              aria-label={`${t("Play")}: ${tl(f.title)}`}
            >
              {f.poster ? (
                <Img src={f.poster} sizes="100vw" alt="" className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              ) : (
                <video src={`${f.src}#t=0.5`} muted playsInline preload="metadata" className="aspect-video w-full object-cover" />
              )}
              <span className="absolute inset-0 bg-linear-to-t from-navy/80 via-navy/20 to-transparent" aria-hidden="true" />
              <span className="keyline-frame absolute inset-3 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
              <span className="btn-gold absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-accent-foreground transition-transform duration-500 group-hover:scale-110 sm:h-20 sm:w-20">
                <PlayIcon size={26} />
              </span>
            </button>
            {/* Caption band below the frame */}
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-cream/15 pb-4">
              <span className="font-display text-2xl font-medium text-cream sm:text-3xl">{tl(f.title)}</span>
              {hasText(f.label) && <span className="eyebrow-caps text-tan">{tl(f.label)}</span>}
            </div>
          </Reveal>
        ))}
      </div>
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
