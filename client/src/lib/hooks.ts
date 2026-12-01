import { useCallback, useEffect, useRef, useState } from "react";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

let scrollSeq = 0;
/** Stops any pending scroll correction (another scroll command or the user took over). */
export function cancelScrollCorrection() {
  scrollSeq++;
}
if (typeof window !== "undefined") {
  for (const ev of ["wheel", "touchstart", "keydown"]) window.addEventListener(ev, cancelScrollCorrection, { passive: true });
}

/**
 * Smooth-scrolls to a section. Photos above the target may finish loading
 * mid-scroll and push it down, so the position is re-checked and corrected —
 * unless the user (or another scroll command) has taken over in the meantime.
 */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const mine = ++scrollSeq;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  const offset = () => el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  let tries = 0;
  const check = () => {
    if (mine !== scrollSeq) return;
    if (Math.abs(offset()) > 8 && tries++ < 4) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(check, 700);
    }
  };
  window.setTimeout(check, 900);
}

export function useScrolled(threshold = 40) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, inView };
}

export function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(target.getTime() - now, 0);
  return {
    done: diff === 0,
    days: Math.floor(diff / 864e5),
    hours: Math.floor((diff / 36e5) % 24),
    minutes: Math.floor((diff / 6e4) % 60),
    seconds: Math.floor((diff / 1e3) % 60),
  };
}

export function useMusic(src: string) {
  // src may be empty: start() then does nothing.
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  const get = useCallback(() => {
    if (!audio.current) {
      const a = new Audio(src);
      a.loop = true;
      a.preload = "auto";
      a.volume = 0.8;
      a.addEventListener("play", () => setPlaying(true));
      a.addEventListener("pause", () => setPlaying(false));
      a.addEventListener("error", () => setPlaying(false));
      audio.current = a;
    }
    return audio.current;
  }, [src]);

  const start = useCallback(() => {
    if (!src) return;
    get()
      .play()
      .catch(() => setPlaying(false));
  }, [get]);
  const stop = useCallback(() => audio.current?.pause(), []);
  const toggle = useCallback(() => {
    const a = audio.current;
    if (a && !a.paused) stop();
    else start();
  }, [start, stop]);

  useEffect(
    () => () => {
      audio.current?.pause();
      audio.current = null;
    },
    [],
  );

  return { playing, start, stop, toggle };
}

export type Music = ReturnType<typeof useMusic>;

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}
