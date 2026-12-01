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
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-background px-6 py-16 text-center text-foreground">
      <LanguagePills className="absolute right-4 top-4 sm:right-5 sm:top-5" />

      <p className="mb-7 text-xs uppercase tracking-widest text-muted-foreground">{t("Together with our families")}</p>
      {c.images.envelope && (
        <div className="relative h-56 w-48 overflow-hidden rounded-t-full border border-accent/40 p-1 sm:h-64 sm:w-56">
          <Img src={c.images.envelope} sizes="224px" loading="eager" fetchPriority="high" alt={`${tl(c.couple.groom)} & ${tl(c.couple.bride)}`} className="h-full w-full rounded-t-full object-cover" />
        </div>
      )}
      <p className="mt-7 font-script text-3xl text-primary">{t("You're invited")}</p>
      <h1 className="mt-3 flex flex-wrap items-baseline justify-center gap-x-3 font-display text-5xl leading-tight sm:text-6xl">
        <span>{tl(c.couple.groom)}</span>
        <span className="font-script text-accent">&amp;</span>
        <span>{tl(c.couple.bride)}</span>
      </h1>
      <div className="my-6 h-px w-16 bg-accent" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">{tl(c.event.dateLabel)}</p>
      <Button variant="solid" size="lg" onClick={onOpen} className="mt-9 max-w-full whitespace-normal">
        <MailIcon size={22} />
        {t("Open invitation")}
      </Button>
    </main>
  );
}
