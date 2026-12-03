import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { SiteContent } from "../../../shared/content.ts";
import { publicApi } from "./api";
import { usePrefs } from "./prefs";

const ContentContext = createContext<SiteContent | null>(null);

/** Loads site content from the API once and provides it to the public site. */
/** Content the server embedded in the page (production); null in development or if missing. */
function embeddedContent(): SiteContent | null {
  try {
    const el = document.getElementById("site-data");
    return el?.textContent ? (JSON.parse(el.textContent) as SiteContent) : null;
  } catch {
    return null;
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const { t } = usePrefs();
  const [content, setContent] = useState<SiteContent | null>(embeddedContent);
  const [error, setError] = useState(false);

  const load = useCallback((signal?: AbortSignal) => {
    setError(false);
    publicApi
      .site(signal)
      .then(setContent)
      .catch((e) => e.name !== "AbortError" && setError(true));
  }, []);

  useEffect(() => {
    if (content) return; // already embedded in the page by the server
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-6 text-center">
        <div>
          <p className="font-display text-2xl text-primary">{t("We couldn't load the invitation.")}</p>
          <button type="button" onClick={() => load()} className="mt-4 rounded-full border border-accent px-5 py-2 text-sm text-primary">
            {t("Try again")}
          </button>
        </div>
      </div>
    );
  }
  if (!content) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background" aria-busy="true">
        <span className="font-display text-4xl text-accent animate-pulse">&amp;</span>
      </div>
    );
  }
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const c = useContext(ContentContext);
  if (!c) throw new Error("useContent must be used inside <ContentProvider>");
  return c;
}
