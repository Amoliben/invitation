import { useEffect, useId, useRef, useState } from "react";
import { LANGUAGES } from "../config/i18n";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { CheckIcon } from "./icons";

/** Compact header dropdown: shows the current language code, lists English / አማርኛ / Afaan Oromoo. */
export function LanguageMenu({ onDark }: { onDark: boolean }) {
  const { lang, setLang, t } = usePrefs();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const current = LANGUAGES.find((l) => l.code === lang)!;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`${t("Language")}: ${current.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        className={cx(
          "grid h-11 min-w-11 place-items-center rounded-full border px-2 text-xs font-semibold transition-colors hover:border-accent hover:text-accent lg:h-9 lg:min-w-9",
          onDark ? "border-cream/40 text-cream" : "border-border text-foreground",
        )}
      >
        {current.short}
      </button>
      {open && (
        <ul id={menuId} role="menu" className="absolute right-0 top-full z-10 mt-2 min-w-44 overflow-hidden rounded-xl border border-border bg-popover py-1 shadow-elegant">
          {LANGUAGES.map((l) => (
            <li key={l.code} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l.code === lang}
                lang={l.code}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={cx(
                  "flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-secondary",
                  l.code === lang ? "font-semibold text-accent" : "text-foreground",
                )}
              >
                {l.name}
                {l.code === lang && <CheckIcon size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Three side-by-side buttons, used on the welcome (envelope) screen. */
export function LanguagePills({ className }: { className?: string }) {
  const { lang, setLang, t } = usePrefs();
  return (
    <div role="radiogroup" aria-label={t("Language")} className={cx("flex rounded-full border border-border bg-background/80 p-1 backdrop-blur", className)}>
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          role="radio"
          aria-checked={l.code === lang}
          lang={l.code}
          onClick={() => setLang(l.code)}
          className={cx(
            "min-h-11 min-w-11 rounded-full px-3 text-xs font-semibold transition-colors sm:px-4 sm:text-sm",
            l.code === lang ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="sm:hidden">{l.short}</span>
          <span className="hidden sm:inline">{l.name}</span>
        </button>
      ))}
    </div>
  );
}
