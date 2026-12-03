import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { scrollToId } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { Img } from "../components/Img";
import { ShareButtons } from "../components/Share";
import { Button, Reveal } from "../components/ui";
import { hasText } from "../lib/text";

/** Final full-bleed invitation with the couple's message and sharing. */
export function Closing() {
  const c = useContent();
  const { t, tl } = usePrefs();
  return (
    <section id={ids.closing} className="relative isolate flex min-h-[85svh] items-center overflow-hidden bg-navy px-5 py-24 text-center text-cream sm:px-6">
      {c.closing.image && <Img src={c.closing.image} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover" />}
      <div className="grain absolute inset-0 -z-10 bg-linear-to-b from-navy/55 via-navy/70 to-navy/92" aria-hidden="true" />
      <div className="keyline-frame pointer-events-none absolute inset-4 m-auto hidden rounded-sm sm:block" aria-hidden="true" />
      <Reveal className="mx-auto max-w-2xl">
        <span className="block text-3xl text-tan/70" aria-hidden="true">❦</span>
        <p className="mt-4 font-script text-3xl text-tan sm:text-4xl">{t("With love")}</p>
        <h2 className="mt-3 font-display text-5xl font-medium leading-tight tracking-tight text-cream sm:text-7xl">
          {tl(c.couple.groom)} <span className="font-script text-tan">&amp;</span> {tl(c.couple.bride)}
        </h2>
        <div className="mx-auto mt-7 flex max-w-xs items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cream/40" />
          <span className="rotate-45 text-tan">◆</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cream/40" />
        </div>
        <p className="mt-7 eyebrow-caps text-cream/85">{tl(c.event.dateLabel)}</p>
        {hasText(c.closing.message) && <p className="mx-auto mt-7 max-w-xl whitespace-pre-line break-words text-lg leading-relaxed text-cream/90 sm:text-xl">{tl(c.closing.message)}</p>}

        {c.sections.rsvp && !c.rsvp.closed && (
          <Button size="lg" onClick={() => scrollToId(ids.rsvp)} className="mt-10 uppercase tracking-[0.2em]">
            {t("RSVP Now")}
          </Button>
        )}
        <p className="mt-12 eyebrow-caps text-cream/60">{t("Share the invitation")}</p>
        <ShareButtons light className="mt-4" />
      </Reveal>
    </section>
  );
}
