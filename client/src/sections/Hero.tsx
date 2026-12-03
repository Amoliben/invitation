import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { cancelScrollCorrection, scrollToId } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { ArrowDownIcon } from "../components/icons";
import { Img } from "../components/Img";
import { Button } from "../components/ui";
import { hasText } from "../lib/text";
import { localDate } from "../lib/calendar";

export function Hero() {
  const c = useContent();
  const { t, tl, lang } = usePrefs();
  const d = localDate(c, lang);
  return (
    <section id={ids.home} className="relative flex min-h-svh flex-col overflow-hidden bg-navy md:flex-row">
      {/* Photo rail (left on desktop, backdrop on mobile) */}
      <div className="absolute inset-0 md:relative md:w-[46%] md:shrink-0">
        {c.images.hero && (
          <Img
            src={c.images.hero}
            alt={`${tl(c.couple.groom)} & ${tl(c.couple.bride)}`}
            loading="eager"
            fetchPriority="high"
            className="hero-zoom h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 md:bg-linear-to-t md:from-navy/30 md:via-navy/10 md:to-navy/40" style={{ background: "linear-gradient(180deg, oklch(16% 0.02 52 / 0.55) 0%, oklch(18% 0.022 52 / 0.35) 45%, oklch(15% 0.02 52 / 0.85) 100%)" }} aria-hidden="true" />
      </div>

      {/* Content band (right) */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 pt-24 text-center text-cream md:pb-0 md:pt-0">
        <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />
        <span className="animate-twinkle pointer-events-none absolute left-[8%] top-[18%] text-2xl text-tan/50" aria-hidden="true">✦</span>
        <span className="animate-twinkle pointer-events-none absolute right-[10%] bottom-[26%] text-base text-tan/40" style={{ animationDelay: "1.3s" }} aria-hidden="true">✦</span>

        <p className="eyebrow-caps text-tan">{t("We're getting married")}</p>

        <h1 className="mt-5 flex flex-col items-center font-display text-6xl font-medium leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">
          <span>{tl(c.couple.groom)}</span>
          <span className="my-1 font-script text-4xl normal-case text-tan sm:my-2 sm:text-5xl">&amp;</span>
          <span>{tl(c.couple.bride)}</span>
        </h1>

        {/* Giant outlined day behind the date line, desktop only */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-[130%] justify-center lg:flex" aria-hidden="true">
          <span className="font-display text-[9rem] font-semibold leading-none text-transparent opacity-25" style={{ WebkitTextStroke: "1px oklch(78% 0.09 84 / 0.6)" }}>{d.day}</span>
        </div>

        <div className="relative mt-8 flex items-center gap-4" aria-hidden="true">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-cream/45" />
          <span className="rotate-45 text-tan">◆</span>
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-cream/45" />
        </div>
        <p className="relative mt-5 eyebrow-caps text-cream/90">{tl(c.event.dateLabel)}</p>

        {hasText(c.hero.message) && <p className="relative mt-7 max-w-md whitespace-pre-line break-words text-base leading-relaxed text-cream/85 sm:text-lg">{tl(c.hero.message)}</p>}

        <div className="relative mt-10 flex flex-col items-center gap-4">
          <Button size="lg" onClick={() => scrollToId(c.sections.rsvp ? ids.rsvp : ids.countdown)} className="w-full uppercase tracking-[0.25em] sm:w-auto">
            {t("You are invited")}
          </Button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          cancelScrollCorrection();
          window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
        }}
        className="absolute bottom-6 left-1/2 z-20 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full text-cream/80 transition-colors hover:text-cream md:left-auto md:right-8 md:translate-x-0"
        aria-label={t("Scroll down")}
      >
        <ArrowDownIcon size={28} className="animate-bounce" />
      </button>
    </section>
  );
}
