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
  return (
    <Section id={ids.invitation} width="4xl">
      {/* Outer stationery card */}
      <Reveal className="stationery relative mx-auto max-w-2xl rounded-3xl bg-card px-8 py-12 text-center shadow-elegant sm:px-14 sm:py-16">
        <p className="eyebrow-caps text-accent">{t("With hearts full of joy")}</p>
        <h2 className="mt-4 font-display text-4xl font-medium text-primary sm:text-5xl">{t("Dear Family and Friends")}</h2>

        {hasText(inv.verse) && (
          <div className="relative mx-auto mt-10 max-w-lg rounded-2xl bg-secondary/60 px-7 py-8 sm:px-10 sm:py-9">
            <span className="absolute -top-5 left-6 font-display text-7xl leading-none text-accent/25" aria-hidden="true">"</span>
            <blockquote className="relative whitespace-pre-line font-display text-lg italic leading-8 text-foreground/80 sm:text-xl sm:leading-9">
              {tl(inv.verse)}
            </blockquote>
            <p className="mt-4 eyebrow-caps text-accent">{tl(inv.verseRef)}</p>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-5 text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
          <p>
            {t("Together with our families, we joyfully invite you to celebrate our marriage on")}{" "}
            <strong className="font-semibold text-foreground">{date}</strong>
            {(hasText(inv.venue) || hasText(inv.city)) && (
              <>
                {". "}{t("The ceremony will be held at")}{" "}
                {hasText(inv.venue) && <strong className="font-semibold text-foreground">{tl(inv.venue)}</strong>}
                {hasText(inv.venue) && hasText(inv.city) && ", "}
                {tl(inv.city)}.
              </>
            )}
          </p>
          {hasText(inv.time) && (
            <p>{t("The ceremony begins at")} <strong className="font-semibold text-foreground">{tl(inv.time)}</strong>.</p>
          )}
          <p>{t("We would be honored to have you share this special day with us.")}</p>
        </div>

        <div className="mx-auto mt-10 flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-accent/55" />
          <span className="rotate-45 text-accent">◆</span>
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-accent/55" />
        </div>
      </Reveal>
    </Section>
  );
}
