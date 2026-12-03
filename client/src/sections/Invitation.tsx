import { ids } from "../config/nav";
import { localDate } from "../lib/calendar";
import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { Reveal, Section } from "../components/ui";
import { hasText } from "../lib/text";

export function Invitation() {
  const c = useContent();
  const { t, tl, lang } = usePrefs();
  const inv = c.invitation;
  const date = localDate(c, lang).short;
  const p = "mt-5 text-sm leading-7 text-muted-foreground sm:mt-7 sm:text-base sm:leading-8";
  return (
    <Section id={ids.invitation} width="3xl">
      <Reveal className="text-center">
        <p className="eyebrow-caps text-accent">{t("With hearts full of joy")}</p>
        <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-primary sm:text-5xl">{t("Dear Family and Friends")}</h2>
        {hasText(inv.verse) && (
          <>
            <blockquote className="relative mx-auto mt-8 max-w-xl whitespace-pre-line font-display text-lg italic leading-8 text-foreground/85 sm:mt-10 sm:text-xl sm:leading-9">
              <span className="pointer-events-none absolute -left-6 -top-4 font-display text-6xl text-accent/25 sm:-left-8" aria-hidden="true">“</span>
              {tl(inv.verse)}
            </blockquote>
            <p className="mt-4 eyebrow-caps text-accent sm:mt-6">{tl(inv.verseRef)}</p>
          </>
        )}
        <p className="mt-8 text-sm leading-7 text-muted-foreground sm:mt-10 sm:text-base sm:leading-8">
          {t("Together with our families, we joyfully invite you to celebrate our marriage on")} <strong className="font-semibold text-foreground">{date}</strong>.
          {(hasText(inv.venue) || hasText(inv.city)) && (
            <>
              {" "}
              {t("The ceremony will be held at")} {hasText(inv.venue) && <strong className="font-semibold text-foreground">{tl(inv.venue)}</strong>}
              {hasText(inv.venue) && hasText(inv.city) && ", "}
              {tl(inv.city)}.
            </>
          )}
        </p>
        {hasText(inv.time) && (
          <p className={p}>
            {t("The ceremony begins at")} <strong className="font-semibold text-foreground">{tl(inv.time)}</strong>.
          </p>
        )}
        <p className={p}>{t("We would be honored to have you share this special day with us.")}</p>
        <div className="mt-10 flex flex-col items-center gap-1 sm:mt-12" aria-hidden="true">
          <span className="rotate-45 text-accent">◆</span>
          <span className="h-10 w-px bg-gradient-to-b from-accent/60 to-rose/40" />
          <span className="-rotate-45 text-rose text-sm">✿</span>
        </div>
      </Reveal>
    </Section>
  );
}
