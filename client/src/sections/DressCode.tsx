import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { Img } from "../components/Img";
import { Reveal, Section, SectionTitle } from "../components/ui";
import { hasText } from "../lib/text";

const HEX = /^#[0-9a-f]{3,8}$/i;

export function DressCode() {
  const c = useContent();
  const { t, tl } = usePrefs();
  const { text, palette, images } = c.dressCode;
  const colors = palette.filter((p) => HEX.test(p));
  if (!hasText(text) && colors.length === 0 && images.length === 0) return null;

  return (
    <Section id={ids.dressCode} width="5xl">
      <SectionTitle eyebrow="What to wear" title="Dress Code" />
      <Reveal className="grid items-start gap-10 md:grid-cols-2 md:gap-14">
        {/* Left: text + palette swatch row */}
        <div className="text-center md:text-left">
          {hasText(text) && <p className="mx-auto max-w-md whitespace-pre-line break-words text-base leading-relaxed text-muted-foreground sm:text-lg md:mx-0">{tl(text)}</p>}
          {colors.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-5 sm:gap-7 md:justify-start" aria-label={t("Color palette")}>
              {colors.map((hex) => (
                <li key={hex} className="flex flex-col items-center gap-2.5">
                  <span
                    className="h-14 w-14 rounded-full ring-4 ring-background transition-transform duration-500 hover:scale-110 sm:h-16 sm:w-16"
                    style={{ backgroundColor: hex, boxShadow: `0 8px 24px -6px ${hex}` }}
                  />
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{hex}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: arch image cluster */}
        {images.length > 0 && (
          <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
            <span
              className="pointer-events-none absolute -right-4 -top-8 hidden select-none font-display text-8xl font-semibold leading-none text-transparent opacity-30 md:block"
              style={{ WebkitTextStroke: "1.2px oklch(60% 0.1 72 / 0.5)" }}
              aria-hidden="true"
            >
              ✦
            </span>
            {images.slice(0, 4).map((src, idx) => (
              <Img key={src + idx} src={src} alt="" sizes="(min-width: 768px) 280px, 50vw" className={`arch aspect-3/4 w-full object-cover shadow-soft ${idx % 2 === 1 ? "md:translate-y-8" : ""}`} />
            ))}
          </div>
        )}
      </Reveal>
    </Section>
  );
}
