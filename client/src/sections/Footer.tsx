import { navItems } from "../config/nav";
import { safeHref } from "../lib/api";
import { useContent } from "../lib/content";
import { scrollToId } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { socialPaths } from "../components/icons";
import { ShareButtons } from "../components/Share";

export function Footer() {
  const c = useContent();
  const { t, tl } = usePrefs();
  const socials = (
    [
      ["Instagram", c.socials.instagram],
      ["Facebook", c.socials.facebook],
      ["Telegram", c.socials.telegram],
    ] as const
  ).filter(([, url]) => safeHref(url));

  return (
    <footer className="grain relative overflow-hidden bg-navy px-5 py-16 text-cream sm:px-6 sm:py-20">
      <span className="pointer-events-none absolute left-[8%] top-[22%] text-2xl text-tan/25 animate-twinkle" aria-hidden="true">✦</span>
      <span className="pointer-events-none absolute right-[10%] top-[68%] text-lg text-tan/20 animate-twinkle" style={{ animationDelay: "1.8s" }} aria-hidden="true">✦</span>
      <div className="mx-auto max-w-5xl text-center">
        <p className="font-display text-4xl font-medium text-tan sm:text-5xl">
          {tl(c.couple.groom)} &amp; {tl(c.couple.bride)}
        </p>
        <p className="mt-3 eyebrow-caps text-cream/65">{tl(c.event.dateLabel)}</p>
        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-cream/70">{t("Thank you for being part of our story.")}</p>
        <ShareButtons light className="mt-7" />

        <nav className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-1" aria-label={t("Footer")}>
          {navItems(c).map((item) => (
            <button key={item.id} type="button" onClick={() => scrollToId(item.id)} className="min-h-11 min-w-11 px-2 py-2 text-sm tracking-wide text-cream/70 transition-colors hover:text-tan">
              {t(item.label)}
            </button>
          ))}
        </nav>

        {socials.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            {socials.map(([label, url]) => (
              <a
                key={label}
                href={safeHref(url)}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full border border-cream/20 text-cream/70 transition-all duration-300 hover:scale-105 hover:border-tan hover:text-tan"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={socialPaths[label]} />
                </svg>
              </a>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-1 text-sm text-cream/65 sm:flex-row sm:justify-center sm:gap-3">
          {c.contact.email && <a href={`mailto:${c.contact.email}`} className="break-all hover:text-tan">{c.contact.email}</a>}
          {c.contact.email && c.contact.phone && <span className="hidden sm:inline" aria-hidden="true">·</span>}
          {c.contact.phone && <a href={`tel:${c.contact.phone}`} className="hover:text-tan">{c.contact.phone}</a>}
        </div>

        <div className="mx-auto mt-12 flex max-w-xs items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-cream/20" />
          <span className="rotate-45 text-tan/60 text-sm">◆</span>
          <span className="h-px flex-1 bg-cream/20" />
        </div>
        <div className="mt-6 text-xs tracking-wider text-cream/45">
          © {new Date().getFullYear()} {tl(c.couple.groom)} &amp; {tl(c.couple.bride)}. {t("Made with love.")}
        </div>
        <div className="mt-3 text-xs tracking-wider text-cream/35">
          <a href="https://jiruutech.com" target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-tan">
            Powered by JiruuTech
          </a>
        </div>
      </div>
    </footer>
  );
}
