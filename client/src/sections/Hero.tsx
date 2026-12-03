import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { cancelScrollCorrection, scrollToId } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { ArrowDownIcon } from "../components/icons";
import { Img } from "../components/Img";
import { Button } from "../components/ui";
import { hasText } from "../lib/text";

export function Hero() {
  const c = useContent();
  const { t, tl } = usePrefs();
  return (
    <section id={ids.home} className="relative flex min-h-svh items-center justify-center overflow-hidden bg-navy">
      {c.images.hero && <Img src={c.images.hero} alt={`${tl(c.couple.groom)} & ${tl(c.couple.bride)}`} loading="eager" fetchPriority="high" className="hero-zoom absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} aria-hidden="true" />
      <div className="grain absolute inset-0" aria-hidden="true" />

      {/* Twinkling stars */}
      <span className="animate-twinkle pointer-events-none absolute left-[10%] top-[20%] text-2xl text-tan/70 sm:text-3xl" aria-hidden="true">✦</span>
      <span className="animate-twinkle pointer-events-none absolute right-[12%] top-[30%] text-xl text-cream/60 sm:text-2xl" style={{ animationDelay: "1.2s" }} aria-hidden="true">✦</span>
      <span className="animate-twinkle pointer-events-none absolute bottom-[24%] left-[16%] text-base text-tan/60 sm:text-xl" style={{ animationDelay: "2.1s" }} aria-hidden="true">✦</span>
      <span className="animate-float-slow pointer-events-none absolute right-[8%] top-[16%] text-3xl text-tan/40 sm:text-5xl" aria-hidden="true">❀</span>
      <span className="animate-float-slow pointer-events-none absolute bottom-[18%] right-[18%] text-2xl text-cream/30 sm:text-4xl" style={{ animationDelay: "2.6s" }} aria-hidden="true">✦</span>

      {/* Thin keyline frame, like a printed card */}
      <div className="keyline-frame pointer-events-none absolute inset-4 m-auto hidden max-w-[120rem] rounded-sm sm:block" aria-hidden="true" />

      <div className="hero-text relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-28 text-center text-cream xl:max-w-5xl">
        <p className="eyebrow-caps text-tan">{t("We're getting married")}</p>
        <h1 className="mt-4 flex flex-col items-center font-display text-6xl font-medium leading-[1.04] tracking-tight sm:flex-row sm:justify-center sm:text-8xl xl:text-9xl">
          <span>{tl(c.couple.groom)}</span>
          <span className="my-2 font-display text-5xl font-medium text-tan sm:mx-4 sm:my-0 sm:text-6xl">&amp;</span>
          <span>{tl(c.couple.bride)}</span>
        </h1>
        <div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-4" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cream/50" />
          <span className="rotate-45 text-tan">◆</span>
          <span className="eyebrow-caps text-cream/95">{tl(c.event.dateLabel)}</span>
          <span className="rotate-45 text-tan">◆</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cream/50" />
        </div>
        {hasText(c.hero.message) && <p className="mx-auto mt-7 max-w-xl whitespace-pre-line break-words text-base leading-relaxed text-cream/90 sm:text-lg">{tl(c.hero.message)}</p>}
        <div className="mt-10 flex justify-center">
          <Button size="lg" onClick={() => scrollToId(c.sections.rsvp ? ids.rsvp : ids.countdown)} className="w-full uppercase tracking-[0.2em] sm:w-auto">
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
        className="absolute bottom-6 left-1/2 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full text-cream/80 transition-colors hover:text-cream"
        aria-label={t("Scroll down")}
      >
        <ArrowDownIcon size={28} className="animate-bounce" />
      </button>
    </section>
  );
}
