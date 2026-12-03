/** Small UI kit for the admin panel. */
import { createContext, useCallback, useContext, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cx } from "../lib/hooks";

export function Btn({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost"; size?: "sm" | "md" }) {
  return (
    <button
      type={type}
      className={cx(
        // Mobile first: 44px tap targets on phones, compact from the sm breakpoint up.
        "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "min-w-11 px-3 text-sm sm:min-h-8 sm:min-w-0 sm:px-2.5 sm:text-xs" : "px-4 py-2 text-sm sm:min-h-9",
        variant === "primary" && "bg-primary text-primary-foreground hover:opacity-90",
        variant === "secondary" && "border border-border bg-card text-foreground hover:bg-secondary",
        variant === "danger" && "bg-destructive text-white hover:opacity-90",
        variant === "ghost" && "text-muted-foreground hover:bg-secondary hover:text-foreground",
        className,
      )}
      {...rest}
    />
  );
}

/** 16px text so iPhones/iPads don't zoom in when a field is tapped; 44px tall on phones. */
export const inputCls =
  "min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-base text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-ring/30 sm:min-h-10";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputCls, props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={cx(inputCls, "resize-y", props.className)} />;
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-2 block text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Card({ title, actions, children, className }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-border pb-4">
          {title && <h2 className="font-sans text-lg font-semibold tracking-tight text-foreground">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
      <div>
        <h1 className="font-sans text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="mt-2 text-base text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 py-0.5">
      {/* 44×44 tap area around a compact switch */}
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="-my-1.5 grid h-11 w-12 shrink-0 place-items-center">
        <span className={cx("relative h-6 w-10 rounded-full transition-colors", checked ? "bg-accent" : "bg-border")}>
          <span className={cx("absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all", checked ? "left-5" : "left-1")} />
        </span>
      </button>
      <span className="pt-1">
        <span className="block text-sm text-foreground">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );
}

export function Badge({ tone, children }: { tone: "green" | "amber" | "red" | "gray"; children: ReactNode }) {
  const tones = {
    green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/20",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/20",
    red: "bg-red-500/15 text-red-700 dark:text-red-300 ring-1 ring-red-500/20",
    gray: "bg-secondary text-muted-foreground ring-1 ring-border",
  };
  return <span className={cx("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export const statusTone = { approved: "green", pending: "amber", rejected: "red" } as const;

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-16 text-center text-sm text-muted-foreground">{children}</p>;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

export const formatDate = (s: string) => new Date(s).toLocaleString();

// ---- Toasts ----
type Toast = { id: number; text: string; error?: boolean };
const ToastContext = createContext<(text: string, error?: boolean) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, error = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, error }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[80] flex flex-col items-end gap-2 sm:inset-x-auto sm:bottom-4 sm:right-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx("rounded-lg px-4 py-2.5 text-sm shadow-elegant", t.error ? "bg-destructive text-white" : "bg-foreground text-background")}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

export const errorText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

/** Filter / tab pills used on admin list pages (44px tall on phones). */
export const pillCls = (active: boolean) =>
  cx(
    "inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-lg px-3 text-sm capitalize transition-colors sm:min-h-8",
    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
  );
