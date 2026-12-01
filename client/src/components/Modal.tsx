import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { CloseIcon } from "./icons";

export function Modal({
  label,
  onClose,
  overlayClassName = "bg-black/90",
  children,
}: {
  label: string;
  onClose: () => void;
  overlayClassName?: string;
  children: ReactNode;
}) {
  const { t } = usePrefs();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, []);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={cx("fixed inset-0 z-[60] flex flex-col items-center justify-center p-4 backdrop-blur-sm", overlayClassName)}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button
        ref={closeBtn}
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full text-cream/80 transition-colors hover:text-cream sm:right-5 sm:top-5"
        aria-label={t("Close")}
      >
        <CloseIcon size={34} />
      </button>
      {children}
    </div>,
    document.body,
  );
}
