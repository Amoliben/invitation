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
          <span className="pointer-events-none absolute left-[12%] bottom-[18%] text-xl text-tan/30 animate-twinkle" aria-hidden="true">✦</span>
        </>
      }
    >
      {done ? (
        <Reveal className="text-center">
          <p className="font-script text-4xl text-tan sm:text-5xl">{t("Just married!")}</p>
          <h2 className="mt-3 text-4xl font-medium text-cream sm:text-5xl">{t("Thank you for celebrating with us")}</h2>
          <p className="mt-5 eyebrow-caps text-cream/75">{tl(c.event.dateLabel)}</p>
        </Reveal>
      ) : (
      <div className="text-center">
        <Reveal as="p" className="eyebrow-caps text-tan">{t("Counting down to")}</Reveal>
        <Reveal as="h2" className="mt-3 font-display text-4xl font-medium text-cream sm:text-5xl">{t("Our Wedding Day")}</Reveal>
        <Reveal className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-4 sm:gap-5">
          {units.map((u) => (
            <div key={u.label} className="stationery relative overflow-hidden rounded-2xl bg-cream/[0.04] py-6 backdrop-blur-sm transition-colors duration-500 hover:bg-cream/[0.07] sm:py-8">
              <div key={u.value} className="tick text-gold font-display text-5xl font-semibold tabular-nums sm:text-6xl">{String(u.value).padStart(2, "0")}</div>
              <div className="mt-3 eyebrow-caps text-cream/65">{t(u.label)}</div>
            </div>
          ))}
        </Reveal>
      </div>
      )}
    </Section>
  );
}
