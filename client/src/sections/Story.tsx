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
        <div className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-rose/50 via-accent/40 to-accent/10 md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />
        <div className="space-y-12 sm:space-y-16">
          {c.story.map((item, i) => (
            <Reveal key={i} className="relative grid gap-5 pl-12 sm:pl-14 md:grid-cols-2 md:gap-14 md:pl-0">
              <span
                className="absolute left-4 top-7 z-10 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border border-accent bg-secondary shadow-[0_0_0_5px_var(--secondary)] md:left-1/2"
                aria-hidden="true"
              >
                <span className="size-1.5 rotate-45 bg-accent" />
              </span>
              {item.img ? (
                <div className={cx("relative", i % 2 === 1 && "md:order-2")}>
                  <div className="absolute -inset-2.5 -z-10 rounded-2xl bg-gradient-to-br from-accent/20 to-rose/15 blur-md" aria-hidden="true" />
                  <Img
                    src={item.img}
                    sizes="(min-width: 768px) 480px, 100vw"
                    alt={`${tl(item.title)} — ${tl(item.year)}`}
                    className="aspect-3/2 w-full rounded-xl object-cover shadow-soft transition-transform duration-700 hover:scale-[1.02] sm:rounded-2xl"
                  />
                </div>
              ) : (
                <div className={cx(i % 2 === 1 && "md:order-2")} />
              )}
              <div className="flex flex-col justify-center">
                <span className="font-script text-2xl leading-snug text-rose sm:text-4xl">{tl(item.year)}</span>
                <h3 className="mt-2 font-display text-2xl font-medium text-primary sm:text-3xl">{tl(item.title)}</h3>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">{tl(item.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
