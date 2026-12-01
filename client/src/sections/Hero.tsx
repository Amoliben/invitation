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

      <span className="animate-float-slow pointer-events-none absolute left-[8%] top-[18%] text-4xl text-tan/50 sm:text-6xl" aria-hidden="true">❀</span>
      <span className="animate-float-slow pointer-events-none absolute right-[10%] top-[26%] text-3xl text-cream/40 sm:text-5xl" style={{ animationDelay: "1.5s" }} aria-hidden="true">✦</span>
      <span className="animate-float-slow pointer-events-none absolute bottom-[16%] left-[14%] text-3xl text-tan/40 sm:text-5xl" style={{ animationDelay: "3s" }} aria-hidden="true">❁</span>

      <div className="hero-text relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-28 text-center text-cream xl:max-w-5xl">
        <p className="font-script text-3xl text-tan sm:text-4xl">{t("We're getting married")}</p>
        <h1 className="mt-3 flex flex-col items-center font-display text-6xl font-medium leading-none tracking-tight sm:flex-row sm:justify-center sm:text-8xl xl:text-9xl">
          <span>{tl(c.couple.groom)}</span>
          <span className="my-1 font-script text-4xl text-tan sm:mx-3 sm:my-0 sm:text-6xl">&amp;</span>
          <span>{tl(c.couple.bride)}</span>
        </h1>
        <div className="mx-auto mt-7 flex max-w-md items-center justify-center gap-3 sm:gap-4" aria-hidden="true">
          <span className="h-px flex-1 bg-cream/40" />
          <span className="text-xs uppercase tracking-[0.25em] text-cream/90 sm:text-sm sm:tracking-[0.3em]">{tl(c.event.dateLabel)}</span>
          <span className="h-px flex-1 bg-cream/40" />
        </div>
        {hasText(c.hero.message) && <p className="mx-auto mt-6 max-w-xl whitespace-pre-line break-words text-base leading-relaxed text-cream/90 sm:text-lg">{tl(c.hero.message)}</p>}
        <div className="mt-9 flex justify-center">
          <Button size="lg" onClick={() => scrollToId(c.sections.rsvp ? ids.rsvp : ids.countdown)} className="w-full uppercase tracking-wider shadow-elegant sm:w-auto">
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
        className="absolute bottom-6 left-1/2 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center text-cream/80 transition-colors hover:text-cream"
        aria-label={t("Scroll down")}
      >
        <ArrowDownIcon size={28} className="animate-bounce" />
      </button>
    </section>
  );
}
