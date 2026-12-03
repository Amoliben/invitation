import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { MailIcon } from "../components/icons";
import { LanguagePills } from "../components/LanguageSwitch";
import { Img } from "../components/Img";
import { Button } from "../components/ui";

/** Landing screen shown before the guest opens the invitation. */
export function Envelope({ onOpen }: { onOpen: () => void }) {
  const c = useContent();
  const { t, tl } = usePrefs();
  return (
    <main className="grain relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-navy px-6 py-16 text-center text-cream">
      <LanguagePills className="absolute right-4 top-4 border-cream/25 bg-cream/10 text-cream sm:right-5 sm:top-5" />

      {/* ambient glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_18%,oklch(60%_0.1_72/0.22),transparent_70%)]" aria-hidden="true" />
      <span className="animate-twinkle pointer-events-none absolute left-[14%] top-[24%] text-xl text-tan/50" aria-hidden="true">✦</span>
      <span className="animate-twinkle pointer-events-none absolute right-[18%] top-[62%] text-base text-tan/40" style={{ animationDelay: "1.4s" }} aria-hidden="true">✦</span>

      <p className="eyebrow-caps relative text-cream/60">{t("Together with our families")}</p>
      {c.images.envelope && (
        <div className="relative mt-8 h-56 w-48 p-[6px] sm:h-64 sm:w-56" aria-hidden="true">
          <div className="arch absolute inset-0 bg-gradient-to-b from-tan/70 to-rose/40 opacity-60 blur-[2px]" />
          <Img src={c.images.envelope} sizes="224px" loading="eager" fetchPriority="high" alt={`${tl(c.couple.groom)} & ${tl(c.couple.bride)}`} className="arch relative h-full w-full object-cover" />
        </div>
      )}
      <p className="relative mt-8 font-script text-3xl text-tan sm:text-4xl">{t("You're invited")}</p>
      <p className="relative mt-4 eyebrow-caps text-cream/70">{t("The wedding of")}</p>
      <h1 className="relative mt-3 flex flex-wrap items-baseline justify-center gap-x-4 font-display text-5xl leading-tight tracking-tight sm:text-6xl">
        <span>{tl(c.couple.groom)}</span>
        <span className="font-script text-accent">&amp;</span>
        <span>{tl(c.couple.bride)}</span>
      </h1>
      <div className="relative my-7 flex items-center gap-3" aria-hidden="true">
        <span className="h-px w-12 bg-tan/50" />
        <span className="rotate-45 text-tan">◆</span>
        <span className="h-px w-12 bg-tan/50" />
      </div>
      <p className="relative eyebrow-caps text-cream/80">{tl(c.event.dateLabel)}</p>
      <Button variant="gold" size="lg" onClick={onOpen} className="relative mt-10 max-w-full whitespace-normal uppercase tracking-[0.2em]">
        <MailIcon size={20} />
        {t("Open invitation")}
      </Button>
    </main>
  );
}
