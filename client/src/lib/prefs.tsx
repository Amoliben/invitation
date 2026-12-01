import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { L } from "../../../shared/content.ts";
import { dictionaries, isLang, type Lang } from "../config/i18n";
import { pick } from "./text";

export type { Lang };
export type Theme = "light" | "dark";

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

interface Prefs {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  /** Translate a fixed UI string. */
  t: (text: string) => string;
  /** Pick the right language from bilingual content. */
  tl: (text: L | undefined) => string;
}

const PrefsContext = createContext<Prefs | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = read("lang");
    return isLang(saved) ? saved : "en";
  });
  const [theme, setThemeState] = useState<Theme>(() => (read("theme") === "dark" ? "dark" : "light"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.lang = lang;
  }, [theme, lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    write("lang", l);
  }, []);
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    write("theme", t);
  }, []);
  const t = useCallback((text: string) => (lang === "en" ? text : (dictionaries[lang][text] ?? text)), [lang]);

  const tl = useCallback((text: L | undefined) => pick(text, lang), [lang]);

  const value = useMemo(() => ({ lang, setLang, theme, setTheme, t, tl }), [lang, setLang, theme, setTheme, t, tl]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return ctx;
}
