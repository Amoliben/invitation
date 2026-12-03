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
      <Reveal className="mx-auto max-w-2xl text-center">
        {hasText(text) && <p className="whitespace-pre-line break-words text-base leading-relaxed text-muted-foreground sm:text-lg">{tl(text)}</p>}
        {colors.length > 0 && (
          <ul className="mt-10 flex flex-wrap justify-center gap-5 sm:gap-7" aria-label={t("Color palette")}>
            {colors.map((hex, i) => (
              <li key={hex} className={`flex flex-col items-center gap-2.5 ${["", "d1", "d2", "d3"][i % 4]}`}>
                <span
                  className="h-14 w-14 rounded-full shadow-soft ring-4 ring-background transition-transform duration-500 hover:scale-110 sm:h-16 sm:w-16"
                  style={{ backgroundColor: hex, boxShadow: `0 8px 24px -6px ${hex}` }}
                />
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{hex}</span>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
      {images.length > 0 && (
        <Reveal className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {images.map((src, i) => (
            <div key={src + i} className={`relative ${["", "d1", "d2"][i % 3]}`}>
              <div className="absolute -inset-2 -z-10 rounded-3xl bg-gradient-to-br from-accent/15 to-rose/10 blur-sm" aria-hidden="true" />
              <Img key={src + i} src={src} alt="" sizes="(min-width: 768px) 300px, 50vw" className="arch aspect-3/4 w-full object-cover shadow-soft" />
            </div>
          ))}
        </Reveal>
      )}
    </Section>
  );
}
