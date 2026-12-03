import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ids } from "../config/nav";
import type { PublicWish as Wish } from "../../../shared/content.ts";
import { publicApi } from "../lib/api";
import { usePrefs } from "../lib/prefs";
import { Modal } from "../components/Modal";
import { pillClass, Section, SectionTitle } from "../components/ui";
import { RSVP_EVENT } from "./Rsvp";

const MIN_CARDS = 8;

function WishCard({ name, text }: { name: string; text: string }) {
  return (
    <figure className="stationery relative flex h-52 w-64 shrink-0 flex-col justify-between overflow-hidden rounded-2xl bg-card p-5 text-left shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-elegant sm:h-60 sm:w-80 sm:p-6">
      <span className="absolute -top-2 left-3 font-display text-6xl leading-none text-rose/30" aria-hidden="true">“</span>
      <span className="absolute right-3 top-4 rotate-45 text-accent/50" aria-hidden="true">◆</span>
      <blockquote className="relative mt-4 line-clamp-3 break-words text-sm leading-relaxed text-muted-foreground">{text}</blockquote>
      <figcaption className="mt-4 flex items-center gap-2 truncate">
        <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
        <span className="truncate font-display text-xl font-medium text-primary">{name}</span>
      </figcaption>
    </figure>
  );
}

export function Wishes() {
  const { t } = usePrefs();
  const { slug = "" } = useParams<{ slug: string }>();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(RSVP_EVENT, bump);
    return () => window.removeEventListener(RSVP_EVENT, bump);
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    publicApi
      .wishes(slug, ctrl.signal)
      .then((w) => {
        setWishes(w);
        setError(false);
      })
      .catch((e) => e.name !== "AbortError" && setError(true))
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [version, slug]);

  // Repeat short lists so the marquee fills the screen.
  const track =
    wishes.length > 0 && wishes.length < MIN_CARDS
      ? Array.from({ length: Math.ceil(MIN_CARDS / wishes.length) }, () => wishes).flat()
      : wishes;
  const msg = "px-5 text-center text-sm text-muted-foreground";

  return (
    <Section id={ids.wishes} tone="muted" bleed>
      <div className="px-5 sm:px-6">
        <SectionTitle eyebrow="From those we love" title="Warm Wishes" subtitle="Heartfelt messages from the people who mean the most to us." />
      </div>
      {loading && <p className={msg}>{t("Loading wishes...")}</p>}
      {!loading && error && <p className={msg}>{t("Could not load the wishes. Please try again later.")}</p>}
      {!loading && !error && wishes.length === 0 && <p className={msg}>{t("No wishes yet. Be the first to send one in the RSVP section!")}</p>}

      {wishes.length > 0 && (
        <>
          <div className="marquee-paused overflow-hidden motion-reduce:overflow-x-auto">
            <div className="flex w-max animate-marquee" style={{ "--marquee-duration": "50s" } as React.CSSProperties}>
              {[0, 1].map((copy) => (
                <div key={copy} className="flex gap-4 pr-4 sm:gap-5 sm:pr-5" aria-hidden={copy === 1 || undefined}>
                  {track.map((w, i) => (
                    <WishCard key={`${w.id}-${i}`} name={w.name} text={w.text} />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 flex justify-center px-5 sm:mt-10">
            <button type="button" onClick={() => setOpen(true)} className={pillClass}>
              {t("View all wishes")} ({wishes.length})
            </button>
          </div>
        </>
      )}

      {open && (
        <Modal label={t("All wishes")} onClose={close} overlayClassName="bg-black/85">
          <div className="max-h-[88svh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background p-5 sm:p-8">
            <h3 className="mb-6 pr-8 font-display text-xl font-medium text-primary sm:text-2xl">
              {t("All wishes")} ({wishes.length})
            </h3>
            <div className="divide-y divide-border">
              {wishes.map((w, i) => (
                <article key={`${w.id}-${i}`} className="py-5 sm:py-6">
                  <h4 className="break-words font-display text-xl font-medium text-primary">{w.name}</h4>
                  <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground sm:text-base">{w.text}</p>
                </article>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </Section>
  );
}
