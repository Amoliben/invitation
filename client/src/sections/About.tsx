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
    <Section id={ids.about}>
      <SectionTitle eyebrow="Get to know us" title="About the Couple" subtitle="Two different worlds that found a perfect rhythm together." />
      <div className="space-y-16 md:space-y-28">
        {c.people.map((person, i) => {
          const name = tl(c.couple[person.who]);
          return (
            <Reveal key={i} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
              <div className={cx("relative flex justify-center", i % 2 === 1 && "md:order-2")}>
                {/* Arch glow */}
                <div className="absolute -inset-4 -z-10 rounded-[14px] bg-gradient-to-br from-accent/25 to-rose/20 blur-2xl" aria-hidden="true" />
                {/* Offset second card for depth */}
                <div className="absolute -right-3 -top-3 h-3/4 w-11/12 rounded-3xl border border-accent/35 bg-transparent" aria-hidden="true" />
                {person.img && (
                  <Img
                    src={person.img}
                    sizes="(min-width: 768px) 540px, 100vw"
                    alt={`${name}, ${tl(person.role)}`}
                    className="arch relative w-full max-w-sm object-cover shadow-elegant md:max-w-none"
                  />
                )}
              </div>
              <div className={cx("text-center md:text-left", i % 2 === 1 && "md:order-1")}>
                <p className="eyebrow-caps text-accent">{tl(person.role)}</p>
                <h3 className="mt-3 font-display text-4xl font-medium text-primary sm:text-5xl">{name}</h3>
                <div className="mx-auto my-6 h-px w-16 bg-gradient-to-r from-transparent via-accent/60 to-transparent md:mx-0" aria-hidden="true" />
                <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground sm:text-lg">{tl(person.bio)}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
