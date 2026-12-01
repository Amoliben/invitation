import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { useCountdown } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { Reveal, Section } from "../components/ui";

export function Countdown() {
  const c = useContent();
  const { t } = usePrefs();
  const { done, days, hours, minutes, seconds } = useCountdown(new Date(c.event.date));
  const { tl } = usePrefs();
  const units = [
    { label: "Days", value: days },
    { label: "Hours", value: hours },
    { label: "Minutes", value: minutes },
    { label: "Seconds", value: seconds },
  ];
  return (
    <Section
      id={ids.countdown}
      tone="dark"
      width="4xl"
      decoration={
        <>
          <span className="pointer-events-none absolute -left-10 top-6 text-[10rem] leading-none text-cream/5" aria-hidden="true">❦</span>
          <span className="pointer-events-none absolute -right-10 bottom-0 text-[10rem] leading-none text-cream/5" aria-hidden="true">❦</span>
        </>
      }
    >
      {done ? (
        <Reveal className="text-center">
          <p className="font-script text-4xl text-tan sm:text-5xl">{t("Just married!")}</p>
          <h2 className="mt-3 text-4xl font-medium text-cream sm:text-5xl">{t("Thank you for celebrating with us")}</h2>
          <p className="mt-5 text-xs uppercase tracking-[0.3em] text-cream/75 sm:text-sm">{tl(c.event.dateLabel)}</p>
        </Reveal>
      ) : (
      <div className="text-center">
        <Reveal as="p" className="font-script text-3xl text-tan sm:text-4xl">{t("Counting down to")}</Reveal>
        <Reveal as="h2" className="mt-2 text-4xl font-medium text-cream sm:text-5xl">{t("Our Wedding Day")}</Reveal>
        <Reveal className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-4 sm:gap-6">
          {units.map((u) => (
            <div key={u.label} className="rounded-2xl border border-cream/15 bg-cream/5 py-6 backdrop-blur-sm sm:py-7">
              <div key={u.value} className="tick font-display text-5xl font-semibold tabular-nums text-tan sm:text-6xl">{String(u.value).padStart(2, "0")}</div>
              <div className="mt-2 text-xs uppercase tracking-[0.25em] text-cream/70">{t(u.label)}</div>
            </div>
          ))}
        </Reveal>
      </div>
      )}
    </Section>
  );
}
