import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { Img } from "../components/Img";
import { Reveal, Section, SectionTitle } from "../components/ui";

export function Story() {
  const c = useContent();
  const { tl } = usePrefs();
  return (
    <Section id={ids.story} tone="muted" width="6xl">
      <SectionTitle eyebrow="How it began" title="Our Love Story" subtitle="Every great love has a beginning. Here's a glimpse of ours." />
      <div className="flex flex-col">
        {c.story.map((item, i) => (
          <Reveal key={i} className="group relative grid items-center gap-8 border-t border-accent/20 py-12 md:grid-cols-12 md:gap-10 md:py-16">
            {/* Outlined year marker, spanning full width visually */}
            <div className="order-first flex items-center gap-5 md:col-span-3 md:flex-col md:items-start md:gap-3">
              <span
                className="shrink-0 select-none font-display text-6xl font-semibold leading-none text-transparent sm:text-7xl"
                style={{ WebkitTextStroke: "1.2px oklch(60% 0.1 72 / 0.6)" }}
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-script text-2xl leading-snug text-rose sm:text-3xl">{tl(item.year)}</span>
            </div>

            {/* Image */}
            {item.img ? (
              <div className="relative md:col-span-5">
                <div className="absolute -inset-2.5 -z-10 rounded-2xl bg-gradient-to-br from-accent/20 to-rose/15 blur-sm" aria-hidden="true" />
                <Img
                  src={item.img}
                  sizes="(min-width: 768px) 480px, 100vw"
                  alt={`${tl(item.title)} — ${tl(item.year)}`}
                  className="aspect-4/3 w-full rounded-2xl object-cover shadow-soft transition-transform duration-700 group-hover:scale-[1.02]"
                />
              </div>
            ) : (
              <div className="md:col-span-5" />
            )}

            {/* Text */}
            <div className="flex flex-col justify-center md:col-span-4">
              <h3 className="font-display text-3xl font-medium text-primary sm:text-4xl">{tl(item.title)}</h3>
              <div className="mt-4 h-px w-14 bg-gradient-to-r from-accent/70 to-transparent" aria-hidden="true" />
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground">{tl(item.text)}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
