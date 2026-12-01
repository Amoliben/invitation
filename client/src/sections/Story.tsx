import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { Img } from "../components/Img";
import { Reveal, Section, SectionTitle } from "../components/ui";

export function Story() {
  const c = useContent();
  const { tl } = usePrefs();
  return (
    <Section id={ids.story} tone="muted" width="5xl">
      <SectionTitle eyebrow="How it began" title="Our Love Story" subtitle="Every great love has a beginning. Here's a glimpse of ours." />
      <div className="relative">
        <div className="absolute left-4 top-0 h-full w-px bg-accent/40 md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />
        <div className="space-y-9 sm:space-y-12">
          {c.story.map((item, i) => (
            <Reveal key={i} className="relative grid gap-4 pl-10 sm:gap-5 sm:pl-12 md:grid-cols-2 md:gap-12 md:pl-0">
              <span className="absolute left-4 top-6 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-background bg-accent shadow sm:h-4 sm:w-4 md:left-1/2" aria-hidden="true" />
              {item.img ? (
                <Img
                  src={item.img}
                  sizes="(min-width: 768px) 480px, 100vw"
                  alt={`${tl(item.title)} — ${tl(item.year)}`}
                  className={cx("aspect-3/2 w-full rounded-xl object-cover shadow-soft sm:rounded-2xl", i % 2 === 1 && "md:order-2")}
                />
              ) : (
                <div className={cx(i % 2 === 1 && "md:order-2")} />
              )}
              <div className="flex flex-col justify-center">
                <span className="font-script text-lg leading-snug text-accent sm:text-3xl">{tl(item.year)}</span>
                <h3 className="mt-1 text-xl font-medium text-primary sm:text-3xl">{tl(item.title)}</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:text-base">{tl(item.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
