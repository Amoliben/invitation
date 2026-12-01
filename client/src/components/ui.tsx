import type { ButtonHTMLAttributes, ElementType, ReactNode } from "react";
import { cx, useInView } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";

const variants = {
  gold: "bg-linear-to-r from-accent to-tan text-accent-foreground shadow-soft hover:scale-105",
  outline: "border border-accent text-primary hover:bg-accent/10",
  solid: "bg-primary text-primary-foreground hover:bg-primary/90",
};
const sizes = { sm: "px-5 py-2 text-sm", md: "px-6 py-2.5 text-sm", lg: "px-8 py-3.5 text-sm" };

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
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full font-semibold transition duration-300 disabled:pointer-events-none disabled:opacity-50",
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
  "inline-flex min-h-11 w-fit items-center justify-center rounded-full border border-accent bg-accent/10 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-primary transition-colors hover:bg-accent/20 sm:px-6 sm:py-3 sm:text-sm";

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

const tones = { default: "", muted: "bg-secondary/40", dark: "relative overflow-hidden bg-navy text-cream" };
/** Container widths. Wider sections stretch further on large monitors; "3xl" stays narrow for reading. */
const widths = {
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl xl:max-w-5xl",
  "5xl": "max-w-5xl xl:max-w-6xl 2xl:max-w-7xl",
  "6xl": "max-w-6xl xl:max-w-7xl 2xl:max-w-[96rem]",
  full: "max-w-[120rem]",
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
    <section id={id} className={cx("scroll-mt-16 py-16 sm:py-24 2xl:py-32", !bleed && "px-5 sm:px-8 lg:px-12 2xl:px-16", tones[tone])}>
      {decoration}
      {bleed ? children : <div className={cx("relative mx-auto", widths[width])}>{children}</div>}
    </section>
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
  const line = light ? "bg-tan/60" : "bg-accent/50";
  const accent = light ? "text-tan" : "text-accent";
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-14 2xl:max-w-3xl">
      {eyebrow && <p className={cx("font-script text-3xl sm:text-4xl", accent)}>{t(eyebrow)}</p>}
      <h2 className={cx("mt-2 text-balance text-4xl font-medium tracking-tight sm:text-5xl", light ? "text-cream" : "text-primary")}>
        {t(title)}
      </h2>
      <div className="mx-auto mt-5 flex items-center justify-center gap-3" aria-hidden="true">
        <span className={cx("h-px w-12", line)} />
        <span className={cx("text-lg", accent)}>❧</span>
        <span className={cx("h-px w-12", line)} />
      </div>
      {subtitle && (
        <p className={cx("mt-5 whitespace-pre-line text-base leading-relaxed sm:text-lg", light ? "text-cream/80" : "text-muted-foreground")}>
          {t(subtitle)}
        </p>
      )}
    </Reveal>
  );
}
