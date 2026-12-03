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
    <main className="relative flex min-h-dvh items-stretch overflow-hidden bg-background">
      {/* Left: photo panel with arch */}
      <div className="relative hidden w-[42%] shrink-0 items-center justify-center bg-navy md:flex">
        {c.images.envelope ? (
          <div className="relative h-[78%] w-[62%] max-w-sm">
            <div className="arch absolute -inset-3 bg-gradient-to-b from-accent/40 to-rose/30 opacity-50 blur-sm" aria-hidden="true" />
            <Img src={c.images.envelope} sizes="(min-width: 768px) 480px, 100vw" loading="eager" fetchPriority="high" alt={`${tl(c.couple.groom)} & ${tl(c.couple.bride)}`} className="arch relative h-full w-full object-cover shadow-elegant" />
            <span className="animate-twinkle absolute -left-4 top-8 text-xl text-tan/70" aria-hidden="true">✦</span>
            <span className="animate-twinkle absolute -right-5 bottom-12 text-base text-tan/60" style={{ animationDelay: "1.6s" }} aria-hidden="true">✦</span>
          </div>
        ) : (
          <span className="font-script text-9xl text-tan/25" aria-hidden="true">&amp;</span>
        )}
        <div className="grain absolute inset-0" aria-hidden="true" />
      </div>

      {/* Right: invitation card */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-16 text-center text-foreground">
        <LanguagePills className="absolute right-4 top-4 sm:right-5 sm:top-5" />

        <p className="eyebrow-caps text-accent">{t("Together with our families")}</p>

        {/* Monogram crest */}
        <div className="relative mt-8 flex items-center justify-center md:hidden">
          {c.images.envelope && (
            <Img src={c.images.envelope} sizes="224px" loading="eager" fetchPriority="high" alt="" className="arch h-44 w-36 object-cover shadow-elegant" />
          )}
        </div>

        <p className="mt-8 font-script text-4xl text-primary md:mt-10">{t("You're invited")}</p>
        <p className="mt-3 eyebrow-caps text-muted-foreground">{t("The wedding of")}</p>

        {/* Stacked names, alternating weight — stationery feel */}
        <h1 className="mt-5 flex flex-col items-center gap-1 font-display text-5xl font-medium leading-tight tracking-tight text-primary sm:text-6xl">
          <span>{tl(c.couple.groom)}</span>
          <span className="my-0.5 font-script text-3xl normal-case tracking-normal text-accent sm:text-4xl">&amp;</span>
          <span>{tl(c.couple.bride)}</span>
        </h1>

        <div className="mt-7 flex items-center gap-3" aria-hidden="true">
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-accent/60" />
          <span className="rotate-45 text-accent">◆</span>
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-accent/60" />
        </div>
        <p className="mt-5 eyebrow-caps text-foreground/70">{tl(c.event.dateLabel)}</p>

        <Button variant="gold" size="lg" onClick={onOpen} className="mt-10 max-w-full whitespace-normal uppercase tracking-[0.25em]">
          <MailIcon size={20} />
          {t("Open invitation")}
        </Button>
      </div>
    </main>
  );
}
