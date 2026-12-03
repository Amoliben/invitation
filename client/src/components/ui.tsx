import type { ButtonHTMLAttributes, ElementType, ReactNode } from "react";
import { cx, useInView } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";

const variants = {
  gold: "btn-gold hover:scale-[1.03]",
  outline: "border border-accent/70 text-primary hover:bg-accent/10 hover:border-accent",
  solid: "bg-primary text-primary-foreground hover:bg-primary/90",
};
const sizes = { sm: "px-5 py-2 text-sm", md: "px-7 py-2.5 text-sm", lg: "px-9 py-3.5 text-sm" };

export function Button({
  variant = "gold",
  size = "md",
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants; size?: keyof typeof sizes }) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition duration-300 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    />
  );
}

/** Pill-shaped secondary button used for "See all", "View all" etc. */
export const pillClass =
  "inline-flex min-h-11 w-fit items-center justify-center rounded-full border border-accent/60 bg-card px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary transition-all duration-300 hover:border-accent hover:bg-accent/10 hover:shadow-soft sm:px-7 sm:py-3 sm:text-xs";

/** Fades/slides children in when scrolled into view. */
export function Reveal({
  as,
  className,
  children,
  ...rest
}: { as?: ElementType; className?: string; children?: ReactNode } & Record<string, unknown>) {
  const Tag = (as ?? "div") as ElementType;
  const { ref, inView } = useInView<HTMLElement>();
  return (
    <Tag ref={ref} className={cx("reveal", inView && "is-visible", className)} {...rest}>
      {children}
    </Tag>
  );
}

const tones = { default: "", muted: "bg-secondary/50", dark: "grain relative overflow-hidden bg-navy text-cream" };
/**
 * Container widths, tuned per section kind:
 *  - "3xl" narrow reading column (closed notes)
 *  - "4xl" editorial lists and cards (Invitation, Details)
 *  - "5xl" split/two-column layouts (Schedule, Locations, FAQ, RSVP, Films, DressCode)
 *  - "6xl" wide multi-column layouts (Countdown, Story, About, Gifts, GuestGallery)
 *  - "full" edge-to-edge masonry (Gallery)
 * Each steps up once more on xl and 2xl so large screens stay balanced.
 */
const widths = {
  "3xl": "max-w-3xl xl:max-w-4xl",
  "4xl": "max-w-4xl xl:max-w-5xl 2xl:max-w-6xl",
  "5xl": "max-w-5xl xl:max-w-6xl 2xl:max-w-7xl",
  "6xl": "max-w-6xl xl:max-w-7xl 2xl:max-w-[88rem]",
  full: "max-w-[110rem]",
};

export function Section({
  id,
  tone = "default",
  width = "6xl",
  bleed = false,
  decoration,
  children,
}: {
  id: string;
  tone?: keyof typeof tones;
  width?: keyof typeof widths;
  bleed?: boolean;
  decoration?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cx("relative scroll-mt-16 py-20 sm:py-28 2xl:py-36", !bleed && "px-5 sm:px-8 lg:px-12 2xl:px-16", tones[tone])}>
      {decoration}
      {bleed ? children : <div className={cx("relative mx-auto", widths[width])}>{children}</div>}
    </section>
  );
}

/** A tiny diamond, the theme's signature separator. */
export function Ornament({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-2", className)} aria-hidden="true">
      <span className={cx("h-px w-10", light ? "bg-tan/50" : "bg-accent/45")} />
      <span className={cx("rotate-45", light ? "text-tan" : "text-accent")}>◆</span>
      <span className="text-[0.6em] opacity-60 -rotate-45" style={{ color: "inherit" }}>◆</span>
      <span className={cx("h-px w-10", light ? "bg-tan/50" : "bg-accent/45")} />
    </span>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  subtitle,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  const { t } = usePrefs();
  const accent = light ? "text-tan" : "text-accent";
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16 2xl:max-w-3xl">
      {eyebrow && <p className={cx("eyebrow-caps", accent, "sm:text-xs")}>{t(eyebrow)}</p>}
      <h2 className={cx("mt-3 text-balance font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl 2xl:text-6xl", light ? "text-cream" : "text-primary")}>
        {t(title)}
      </h2>
      <Ornament className="mx-auto mt-6 justify-center" light={light} />
      {subtitle && (
        <p className={cx("mt-6 whitespace-pre-line text-base leading-relaxed text-pretty sm:text-lg", light ? "text-cream/75" : "text-muted-foreground")}>
          {t(subtitle)}
        </p>
      )}
    </Reveal>
  );
}
