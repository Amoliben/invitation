import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { scrollToId } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { Img } from "../components/Img";
import { ShareButtons } from "../components/Share";
import { Button, Reveal } from "../components/ui";
import { hasText } from "../lib/text";

/** Final section: split composition — arch photo left, message band right. */
export function Closing() {
  const c = useContent();
  const { t, tl } = usePrefs();
  return (
    <section id={ids.closing} className="relative flex min-h-[90svh] flex-col overflow-hidden bg-navy md:flex-row">
      {/* Photo panel — tall arch, left */}
      <div className="relative flex w-full items-center justify-center px-8 py-16 md:w-[44%] md:shrink-0 md:py-0">
        {c.closing.image && (
          <div className="relative h-full max-h-[60svh] w-full max-w-sm md:h-[74%] md:max-h-none">
            <div className="arch absolute -inset-3 bg-gradient-to-b from-tan/40 to-rose/25 opacity-50 blur-sm" aria-hidden="true" />
            <Img src={c.closing.image} alt="" aria-hidden="true" className="arch relative h-full w-full object-cover shadow-elegant" />
          </div>
        )}
        <div className="grain absolute inset-0" aria-hidden="true" />
      </div>

      {/* Message band, right */}
      <div className="relative flex flex-1 items-center px-6 py-16 text-center text-cream md:px-12 md:py-24">
        <span className="animate-twinkle pointer-events-none absolute left-[12%] top-[20%] text-lg text-tan/40" aria-hidden="true">✦</span>
        <span className="animate-twinkle pointer-events-none absolute right-[14%] bottom-[24%] text-base text-tan/35" style={{ animationDelay: "1.5s" }} aria-hidden="true">✦</span>

        <Reveal className="mx-auto max-w-xl">
          <span className="block text-3xl text-tan/70" aria-hidden="true">❦</span>
          <p className="mt-4 font-display text-3xl font-medium text-tan sm:text-4xl">{t("With love")}</p>
          <h2 className="mt-3 flex flex-col items-center font-display text-5xl font-medium leading-tight tracking-tight sm:text-6xl">
            <span>{tl(c.couple.groom)}</span>
            <span className="my-1 font-display text-3xl font-medium text-tan">&amp;</span>
            <span>{tl(c.couple.bride)}</span>
          </h2>
          <div className="mx-auto mt-7 flex max-w-xs items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cream/40" />
            <span className="rotate-45 text-tan">◆</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cream/40" />
          </div>
          <p className="mt-6 eyebrow-caps text-cream/85">{tl(c.event.dateLabel)}</p>
          {hasText(c.closing.message) && <p className="mx-auto mt-7 max-w-lg whitespace-pre-line break-words text-lg leading-relaxed text-cream/90 sm:text-xl">{tl(c.closing.message)}</p>}

          {c.sections.rsvp && !c.rsvp.closed && (
            <Button size="lg" onClick={() => scrollToId(ids.rsvp)} className="mt-10 uppercase tracking-[0.25em]">
              {t("RSVP Now")}
            </Button>
          )}
          <p className="mt-12 eyebrow-caps text-cream/55">{t("Share the invitation")}</p>
          <ShareButtons light className="mt-4" />
        </Reveal>
      </div>
    </section>
  );
}
