import { useState } from "react";
import type { GiftAccount } from "../../../shared/content.ts";
import { accountDigits } from "../config/banks";
import { copyText, cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { CheckIcon, CopyIcon } from "./icons";
import { hasText } from "../lib/text";

/** One gift account, styled like the original invitation: bank, holder, number + copy button. */
export function GiftCard({ account, className }: { account: GiftAccount; className?: string }) {
  const { t, tl } = usePrefs();
  const [copied, setCopied] = useState(false);
  const number = account.number.trim();

  async function copy() {
    await copyText(accountDigits(number));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <article className={cx("stationery relative overflow-hidden rounded-2xl bg-card p-6 text-center shadow-soft transition-shadow duration-500 hover:shadow-elegant sm:rounded-3xl sm:p-8", className)}>
      <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" aria-hidden="true" />
      <span className="eyebrow-caps text-accent">{tl(account.bank) || t("Bank account")}</span>
      <h3 className="mt-3 font-display text-2xl font-medium text-primary sm:text-3xl">{account.holder}</h3>
      {hasText(account.note) && <p className="mt-1 break-words text-sm text-muted-foreground">{tl(account.note)}</p>}
      <div className="mx-auto my-5 h-px w-10 bg-gradient-to-r from-transparent via-accent/50 to-transparent" aria-hidden="true" />
      <p className="eyebrow-caps text-muted-foreground">{t("Account number")}</p>
      <div className="mt-2 flex items-center justify-center gap-2">
        <p className="select-all break-all font-mono text-lg tracking-widest text-foreground sm:text-xl">{number || "—"}</p>
        {number && (
          <button
            type="button"
            onClick={copy}
            aria-label={`${t("Copy account number")} — ${account.holder}`}
            title={t("Copy account number")}
            className="grid size-11 shrink-0 place-items-center rounded-full text-primary transition-all duration-300 hover:bg-accent/15 hover:text-accent active:bg-accent/25"
          >
            {copied ? <CheckIcon className="size-5 text-accent" /> : <CopyIcon className="size-5" />}
          </button>
        )}
      </div>
      <p className="mt-1 h-4 eyebrow-caps text-accent" role="status">
        {copied ? t("Copied!") : ""}
      </p>
    </article>
  );
}
