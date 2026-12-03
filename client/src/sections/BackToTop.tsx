import { cancelScrollCorrection, cx, useScrolled } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { ArrowUpIcon } from "../components/icons";

/** Floating "back to top" button; sits above the music button when that is shown. */
export function BackToTop({ aboveMusic }: { aboveMusic: boolean }) {
  const visible = useScrolled(900);
  const { t } = usePrefs();
  return (
    <button
      type="button"
      onClick={() => {
        cancelScrollCorrection();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      aria-label={t("Back to top")}
      title={t("Back to top")}
      tabIndex={visible ? 0 : -1}
      className={cx(
        "fixed right-[max(1.25rem,env(safe-area-inset-right))] z-50 grid h-12 w-12 place-items-center rounded-full border border-accent/60 bg-background/90 text-foreground shadow-soft backdrop-blur-md transition-all duration-500 hover:border-accent hover:scale-105 hover:text-accent sm:right-8",
        aboveMusic ? "bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.25rem))] sm:bottom-[6.5rem]" : "bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:bottom-8",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <ArrowUpIcon size={20} />
    </button>
  );
}
