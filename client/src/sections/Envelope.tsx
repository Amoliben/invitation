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
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-navy px-6 py-16 text-center">
      {/* Full-bleed photo background */}
      {c.images.envelope && (
        <Img
          src={c.images.envelope}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-b from-navy/75 via-navy/65 to-navy/85" aria-hidden="true" />
      <div className="grain absolute inset-0" aria-hidden="true" />

      {/* Thin keyline frame around the whole screen */}
      <div className="keyline-frame pointer-events-none absolute inset-3 m-auto hidden rounded-sm sm:block" aria-hidden="true" />

      <LanguagePills className="absolute right-4 top-4 border-cream/25 bg-cream/10 text-cream sm:right-5 sm:top-5" />

      {/* Center card content */}
      <div className="relative z-10 mx-auto max-w-2xl text-cream">
        <p className="eyebrow-caps text-cream/75">{t("Together with our families")}</p>

        <p className="mt-8 font-display text-4xl font-medium text-tan sm:text-5xl">{t("You're invited")}</p>
        <p className="mt-3 eyebrow-caps text-cream/60">{t("The wedding of")}</p>

        {/* Names with gold ampersand */}
        <h1 className="mt-5 flex flex-col items-center gap-1 font-display text-5xl font-medium leading-tight tracking-tight text-cream sm:text-6xl md:text-7xl">
          <span>{tl(c.couple.groom)}</span>
          <span className="my-0.5 font-display text-3xl font-medium normal-case tracking-normal text-tan sm:text-4xl">&amp;</span>
          <span>{tl(c.couple.bride)}</span>
        </h1>

        <div className="mt-7 flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-tan/60" />
          <span className="rotate-45 text-tan">◆</span>
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-tan/60" />
        </div>
        <p className="mt-5 eyebrow-caps text-cream/85">{tl(c.event.dateLabel)}</p>

        <div className="mt-10 flex justify-center">
          <Button variant="gold" size="lg" onClick={onOpen} className="max-w-full whitespace-normal uppercase tracking-[0.25em]">
            <MailIcon size={20} />
            {t("Open invitation")}
          </Button>
        </div>
      </div>

      {/* Twinkling stars */}
      <span className="animate-twinkle pointer-events-none absolute left-[10%] top-[18%] text-xl text-tan/50" aria-hidden="true">✦</span>
      <span className="animate-twinkle pointer-events-none absolute right-[12%] top-[28%] text-base text-tan/40" style={{ animationDelay: "1.4s" }} aria-hidden="true">✦</span>
      <span className="animate-twinkle pointer-events-none absolute bottom-[20%] left-[16%] text-base text-tan/40" style={{ animationDelay: "2.2s" }} aria-hidden="true">✦</span>
    </main>
  );
}
