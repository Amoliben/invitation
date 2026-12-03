import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { useCountdown } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { Reveal, Section } from "../components/ui";

export function Countdown() {
  const c = useContent();
  const { t, tl } = usePrefs();
  const { done, days, hours, minutes, seconds } = useCountdown(new Date(c.event.date));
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
      width="5xl"
      decoration={
        <>
          {/* side text */}
          <span className="pointer-events-none absolute -left-2 top-1/2 hidden -translate-y-1/2 -rotate-90 select-none font-display text-xs uppercase tracking-[0.5em] text-cream/15 sm:block" aria-hidden="true">
            Save the Date
          </span>
          <span className="pointer-events-none absolute -right-2 top-1/2 hidden -translate-y-1/2 rotate-90 select-none font-display text-xs uppercase tracking-[0.5em] text-cream/15 sm:block" aria-hidden="true">
            Save the Date
          </span>
          <span className="pointer-events-none absolute -left-10 top-6 text-[9rem] leading-none text-cream/[0.04]" aria-hidden="true">❦</span>
          <span className="pointer-events-none absolute -right-10 bottom-0 text-[9rem] leading-none text-cream/[0.04]" aria-hidden="true">❦</span>
        </>
      }
    >
      {done ? (
        <Reveal className="text-center">
          <p className="font-display text-4xl font-medium text-tan sm:text-5xl">{t("Just married!")}</p>
          <h2 className="mt-3 font-display text-4xl font-medium text-cream sm:text-5xl">{t("Thank you for celebrating with us")}</h2>
          <p className="mt-5 eyebrow-caps text-cream/70">{tl(c.event.dateLabel)}</p>
        </Reveal>
      ) : (
        <div>
          <Reveal className="mb-8 text-center sm:mb-10">
            <p className="eyebrow-caps text-tan">{t("Counting down to")}</p>
            <h2 className="mt-3 font-display text-4xl font-medium text-cream sm:text-5xl">{t("Our Wedding Day")}</h2>
          </Reveal>

          {/* Horizontal band: each unit is a tall strip separated by accent lines */}
          <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-cream/10 sm:grid-cols-4">
            {units.map((u, i) => (
              <div
                key={u.label}
                className="relative flex flex-col items-center justify-center bg-cream/[0.04] px-4 py-8 text-center backdrop-blur-sm transition-colors duration-500 hover:bg-cream/[0.08] sm:py-10"
              >
                {/* Thin vertical separator between cells (not on last) */}
                {i < 3 && (
                  <span className="absolute -right-px top-[15%] h-[70%] w-px bg-cream/10" aria-hidden="true" />
                )}
                <span key={u.value} className="tick text-gold font-display text-5xl font-semibold tabular-nums sm:text-6xl">
                  {String(u.value).padStart(2, "0")}
                </span>
                <span className="mt-3 eyebrow-caps text-cream/55">{t(u.label)}</span>
              </div>
            ))}
          </Reveal>
        </div>
      )}
    </Section>
  );
}
