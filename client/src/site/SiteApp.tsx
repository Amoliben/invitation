import { lazy, Suspense, useEffect, useState } from "react";
import { ContentProvider, useContent } from "../lib/content";
import { useMusic } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { Envelope } from "../sections/Envelope";

// The full invitation is a separate download; it is fetched in the background while the
// guest looks at the envelope, so it's ready (or nearly) by the time they tap "Open".
const loadMain = () => import("./MainSite");
const MainSite = lazy(loadMain);

function Site() {
  const c = useContent();
  const { tl } = usePrefs();
  const [opened, setOpened] = useState(false);
  const music = useMusic(c.music);

  useEffect(() => {
    document.title = `${tl(c.couple.groom)} & ${tl(c.couple.bride)}`;
    // Apply colour theme
    const theme = c.theme ?? "champagne";
    document.documentElement.setAttribute("data-theme", theme);
    return () => { document.documentElement.removeAttribute("data-theme"); };
  }, [c, tl]);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    idle(() => void loadMain());
  }, []);

  if (!opened) {
    return (
      <Envelope
        onOpen={() => {
          music.start();
          setOpened(true);
          window.scrollTo({ top: 0, behavior: "instant" });
        }}
      />
    );
  }

  return (
    <Suspense fallback={<div className="min-h-dvh bg-navy" aria-busy="true" />}>
      <MainSite music={music} />
    </Suspense>
  );
}

export default function SiteApp() {
  return (
    <ContentProvider>
      <Site />
    </ContentProvider>
  );
}
