import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ids, navItems } from "../config/nav";
import { useContent } from "../lib/content";
import { cx, scrollToId, useScrolled } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "../components/icons";
import { LanguageMenu } from "../components/LanguageSwitch";
import { Button } from "../components/ui";

type Item = { id: string; label: string };

function PrefToggles({ onDark }: { onDark: boolean }) {
  const { theme, setTheme, t } = usePrefs();
  const cls = cx(
    "grid h-11 min-w-11 place-items-center rounded-full border px-2 text-xs font-semibold transition-colors hover:border-accent hover:text-accent lg:h-9 lg:min-w-9",
    onDark ? "border-cream/40 text-cream" : "border-border text-foreground",
  );
  return (
    <div className="flex shrink-0 items-center gap-2">
      <LanguageMenu onDark={onDark} />
      <button type="button" className={cls} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={t("Toggle dark mode")}>
        {theme === "dark" ? "☀" : "☾"}
      </button>
    </div>
  );
}

const linkCls = "whitespace-nowrap text-sm font-medium tracking-wide transition-colors hover:text-accent";

/**
 * Large-screen links, inline in the header. Shows as many links as fit the
 * available width; any that don't fit go into a small "More" dropdown, so the
 * header never wraps or overflows (e.g. on 1024–1440px laptops).
 */
function DesktopLinks({ items, solid, go }: { items: Item[]; solid: boolean; go: (id: string) => void }) {
  const { t, lang } = usePrefs();
  const box = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLUListElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(items.length);
  const [moreOpen, setMoreOpen] = useState(false);
  const labels = items.map((i) => t(i.label)).join("|");

  useLayoutEffect(() => {
    const container = box.current;
    const m = measure.current;
    if (!container || !m) return;
    const calc = () => {
      const avail = container.clientWidth;
      const widths = [...m.children].map((c) => (c as HTMLElement).getBoundingClientRect().width);
      const moreW = widths.pop() ?? 0; // last measured child is the "More" button
      const gap = parseFloat(getComputedStyle(m).columnGap) || 0;
      let n = widths.length;
      const need = (k: number) => widths.slice(0, k).reduce((s, w) => s + w, 0) + Math.max(k - 1, 0) * gap + (k < widths.length ? (k ? gap : 0) + moreW : 0);
      while (n > 0 && need(n) > avail) n--;
      setCount(n);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(container);
    document.fonts?.ready.then(calc);
    return () => ro.disconnect();
  }, [labels, lang]);

  // Close the dropdown on outside click / Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: PointerEvent) => !moreRef.current?.contains(e.target as Node) && setMoreOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  const visible = items.slice(0, count);
  const hidden = items.slice(count);
  const color = solid ? "text-foreground" : "text-cream/90";

  return (
    <div ref={box} className="relative hidden min-w-0 flex-1 justify-end lg:flex">
      {/* Invisible copy used only to measure link widths */}
      <ul ref={measure} aria-hidden="true" className="pointer-events-none invisible absolute right-0 flex gap-5 2xl:gap-7">
        {items.map((i) => (
          <li key={i.id} className={linkCls}>{t(i.label)}</li>
        ))}
        <li className={cx(linkCls, "flex items-center gap-1")}>
          {t("More")} <ChevronDownIcon size={14} />
        </li>
      </ul>

      <ul className="flex items-center gap-5 2xl:gap-7">
        {visible.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => go(item.id)} className={cx(linkCls, color)}>
              {t(item.label)}
            </button>
          </li>
        ))}
        {hidden.length > 0 && (
          <li>
            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((o) => !o)}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                className={cx(linkCls, color, "flex items-center gap-1")}
              >
                {t("More")} <ChevronDownIcon size={14} className={cx("transition-transform", moreOpen && "rotate-180")} />
              </button>
              {moreOpen && (
                <ul className="absolute right-0 top-full mt-3 min-w-48 overflow-hidden rounded-xl border border-border bg-popover py-1 shadow-elegant">
                  {hidden.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          go(item.id);
                        }}
                        className="block w-full px-4 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-accent"
                      >
                        {t(item.label)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        )}
      </ul>
    </div>
  );
}

export function Navbar() {
  const content = useContent();
  const scrolled = useScrolled(40);
  const [open, setOpen] = useState(false);
  const { t, tl } = usePrefs();
  const solid = scrolled || open;
  const items = navItems(content);
  const showRsvp = content.sections.rsvp && !content.rsvp.closed;
  // The RSVP button already sits in the header on large screens.
  const desktopItems = showRsvp ? items.filter((i) => i.id !== ids.rsvp) : items;
  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  // Close the mobile menu if the window grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        solid ? "border-b border-accent/20 bg-background/95 shadow-soft backdrop-blur-md" : "bg-transparent",
      )}
    >
      <nav className="flex w-full items-center gap-3 px-4 py-3 sm:gap-4 sm:px-8 sm:py-4 lg:gap-6 lg:px-12 2xl:px-16" aria-label={t("Primary navigation")}>
        <button
          type="button"
          onClick={() => go(ids.home)}
          className={cx(
            "inline-flex min-h-11 min-w-11 shrink-0 items-baseline gap-1.5 font-display text-xl font-semibold tracking-wide transition-colors",
            solid ? "text-primary" : "text-cream",
          )}
          aria-label={`${tl(content.couple.groom)} & ${tl(content.couple.bride)} — ${t("Home")}`}
        >
          {tl(content.couple.groom)[0]}
          <span className="font-display text-accent">&amp;</span>
          {tl(content.couple.bride)[0]}
        </button>

        <DesktopLinks items={desktopItems} solid={solid} go={go} />

        {showRsvp && (
          <div className="hidden shrink-0 lg:block">
            <Button size="sm" onClick={() => go(ids.rsvp)} className="uppercase tracking-[0.15em]">
              {t("RSVP")}
            </Button>
          </div>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:ml-0">
          <PrefToggles onDark={!solid} />
          {/* Hamburger: phones and tablets only */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className={cx("grid h-11 w-11 place-items-center lg:hidden", solid ? "text-primary" : "text-cream")}
            aria-label={t(open ? "Close menu" : "Open menu")}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <CloseIcon size={28} /> : <MenuIcon size={28} />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        inert={!open}
        className={cx("grid transition-[grid-template-rows] duration-500 lg:hidden", open ? "grid-rows-[1fr] border-b border-accent/20" : "grid-rows-[0fr]")}
      >
        <div className="overflow-hidden">
          <ul className="flex max-h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto px-6 py-2 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:px-8">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => go(item.id)}
                  className="w-full border-b border-border/50 py-3.5 text-left font-display text-lg font-medium text-foreground transition-colors hover:text-accent"
                >
                  {t(item.label)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
