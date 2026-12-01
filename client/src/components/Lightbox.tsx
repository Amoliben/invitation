import { useCallback, useEffect, useRef } from "react";
import type { MediaRef } from "../../../shared/content.ts";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { ChevronLeft, ChevronRight } from "./icons";
import { Img } from "./Img";
import { Modal } from "./Modal";

const SWIPE = 50;
const navBtn = "grid h-12 w-12 place-items-center rounded-full text-cream/80 transition-colors hover:bg-white/10 hover:text-cream";

/** Full-screen viewer for photos and videos with keyboard + swipe navigation. */
export function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
  alt,
}: {
  items: MediaRef[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
  alt: (i: number) => string;
}) {
  const { t } = usePrefs();
  const touchX = useRef<number | null>(null);
  const n = items.length;
  const prev = useCallback(() => onIndexChange((index + n - 1) % n), [index, n, onIndexChange]);
  const next = useCallback(() => onIndexChange((index + 1) % n), [index, n, onIndexChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next]);

  const item = items[index];
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      touchX.current = null;
      if (Math.abs(dx) > SWIPE) (dx > 0 ? prev : next)();
    },
  };
  const mediaClass = "max-h-[78dvh] max-w-full rounded-xl object-contain shadow-elegant sm:max-w-[80vw]";

  return (
    <Modal label={t("Image viewer")} onClose={onClose}>
      {n > 1 && (
        <>
          <button type="button" onClick={prev} className={`${navBtn} absolute left-4 top-1/2 hidden -translate-y-1/2 sm:grid lg:left-8`} aria-label={t("Previous")}>
            <ChevronLeft size={40} />
          </button>
          <button type="button" onClick={next} className={`${navBtn} absolute right-4 top-1/2 hidden -translate-y-1/2 sm:grid lg:right-8`} aria-label={t("Next")}>
            <ChevronRight size={40} />
          </button>
        </>
      )}
      {item.kind === "video" ? (
        <video key={item.url} src={item.url} className={mediaClass} controls autoPlay playsInline {...swipe} />
      ) : (
        <Img key={item.url} src={item.url} sizes="90vw" loading="eager" alt={alt(index)} className={cx(mediaClass, "lightbox-in")} {...swipe} />
      )}
      {n > 1 && (
        <div className="mt-4 flex items-center gap-4 text-cream/80">
          <button type="button" onClick={prev} className={`${navBtn} sm:hidden`} aria-label={t("Previous")}>
            <ChevronLeft size={32} />
          </button>
          <span className="min-w-12 text-center text-sm tabular-nums" aria-live="polite">
            {index + 1} / {n}
          </span>
          <button type="button" onClick={next} className={`${navBtn} sm:hidden`} aria-label={t("Next")}>
            <ChevronRight size={32} />
          </button>
        </div>
      )}
    </Modal>
  );
}
