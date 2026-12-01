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
        <h2 className="text-3xl text-primary sm:text-5xl">{t("Dear Family and Friends")}</h2>
        {hasText(inv.verse) && (
          <>
            <blockquote className="mt-6 whitespace-pre-line text-sm italic leading-7 text-muted-foreground sm:mt-8 sm:text-base sm:leading-8">“{tl(inv.verse)}”</blockquote>
            <p className="mt-4 font-display text-lg text-foreground sm:mt-6 sm:text-xl">{tl(inv.verseRef)}</p>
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
        <div className="mx-auto mt-8 flex w-fit items-center sm:mt-10" aria-hidden="true">
          <span className="h-8 w-8 rounded-full border-[3px] border-accent" />
          <span className="-ml-3 h-8 w-8 rounded-full border-[3px] border-tan" />
        </div>
      </Reveal>
    </Section>
  );
}
