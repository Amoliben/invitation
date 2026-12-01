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
      <div className="space-y-14 md:space-y-24">
        {c.people.map((person, i) => {
          const name = tl(c.couple[person.who]);
          return (
            <Reveal key={i} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
              <div className={cx("relative", i % 2 === 1 && "md:order-2")}>
                <div className="absolute -inset-3 -z-10 rounded-3xl bg-linear-to-br from-accent/30 to-tan/20 blur-xl" aria-hidden="true" />
                {person.img && (
                  <Img src={person.img} sizes="(min-width: 768px) 560px, 100vw" alt={`${name}, ${tl(person.role)}`} className="mx-auto aspect-4/5 w-full max-w-md rounded-3xl object-cover shadow-elegant md:max-w-none" />
                )}
              </div>
              <div className="text-center md:text-left">
                <p className="font-script text-3xl text-accent">{tl(person.role)}</p>
                <h3 className="mt-1 text-4xl font-medium text-primary sm:text-5xl">{name}</h3>
                <div className="mx-auto my-5 h-px w-16 bg-accent/50 md:mx-0" aria-hidden="true" />
                <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground sm:text-lg">{tl(person.bio)}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
