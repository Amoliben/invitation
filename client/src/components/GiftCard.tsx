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
    <article className={cx("rounded-2xl bg-card p-5 text-center shadow-soft sm:rounded-3xl sm:p-6", className)}>
      <span className="text-xs font-semibold uppercase tracking-wider text-accent">{tl(account.bank) || t("Bank account")}</span>
      <h3 className="mt-2 text-xl font-medium text-primary sm:text-2xl">{account.holder}</h3>
      {hasText(account.note) && <p className="mt-0.5 break-words text-sm text-muted-foreground">{tl(account.note)}</p>}
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("Account number")}</p>
      <div className="mt-1 flex items-center justify-center gap-2">
        <p className="select-all break-all font-mono text-lg tracking-wider text-foreground sm:text-xl">{number || "—"}</p>
        {number && (
          <button
            type="button"
            onClick={copy}
            aria-label={`${t("Copy account number")} — ${account.holder}`}
            title={t("Copy account number")}
            className="grid size-11 shrink-0 place-items-center rounded-full text-primary transition-colors hover:bg-accent/15 active:bg-accent/25"
          >
            {copied ? <CheckIcon className="size-5 text-accent" /> : <CopyIcon className="size-5" />}
          </button>
        )}
      </div>
      <p className="mt-1 h-4 text-xs font-medium text-accent" role="status">
        {copied ? t("Copied!") : ""}
      </p>
    </article>
  );
}
