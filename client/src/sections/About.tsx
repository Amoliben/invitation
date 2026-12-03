import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { Img } from "../components/Img";
import { Reveal, Section, SectionTitle } from "../components/ui";

export function About() {
  const c = useContent();
  const { tl } = usePrefs();
  return (
    <Section id={ids.about} width="5xl">
      <SectionTitle eyebrow="Get to know us" title="About the Couple" subtitle="Two different worlds that found a perfect rhythm together." />
      <div className="space-y-20 md:space-y-0">
        {c.people.map((person, i) => {
          const name = tl(c.couple[person.who]);
          const initial = name[0] ?? "";
          return (
            <Reveal key={i} className="md:grid md:grid-cols-12 md:items-center md:gap-8">
              {/* Photo column */}
              <div className={cx("relative flex justify-center md:col-span-5 md:justify-start", i % 2 === 1 && "md:order-2 md:justify-end")}>
                <div className="absolute -inset-4 -z-10 rounded-full bg-gradient-to-br from-accent/20 to-rose/15 blur-2xl" aria-hidden="true" />
                {/* Offset frame behind */}
                <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-3xl border border-accent/40" aria-hidden="true" />
                {/* Giant initial behind the photo */}
                <span
                  className="pointer-events-none absolute -left-2 -top-10 select-none font-display text-8xl font-semibold text-transparent opacity-40 sm:text-9xl"
                  style={{ WebkitTextStroke: "1.2px oklch(60% 0.1 72 / 0.5)" }}
                  aria-hidden="true"
                >
                  {initial}
                </span>
                {person.img && (
                  <Img
                    src={person.img}
                    sizes="(min-width: 768px) 540px, 100vw"
                    alt={`${name}, ${tl(person.role)}`}
                    className="relative w-full max-w-sm rounded-3xl object-cover shadow-elegant md:max-w-none"
                  />
                )}
              </div>

              {/* Text column */}
              <div className={cx("mt-10 text-center md:col-span-7 md:mt-0 md:px-6 lg:px-10", i % 2 === 1 ? "md:order-1 md:text-right" : "md:text-left")}>
                <p className="eyebrow-caps text-accent">{tl(person.role)}</p>
                <h3 className="mt-3 font-display text-5xl font-medium tracking-tight text-primary sm:text-6xl">{name}</h3>
                <div
                  className={cx("my-7 h-px w-20 bg-gradient-to-r from-transparent via-accent/70 to-transparent", i % 2 === 1 ? "md:ml-auto" : "md:mr-auto")}
                  aria-hidden="true"
                />
                <p className="mx-auto max-w-xl whitespace-pre-line text-base leading-relaxed text-muted-foreground sm:text-lg md:mx-0">{tl(person.bio)}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
