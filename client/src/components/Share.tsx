import { useState } from "react";
import { copyText, cx } from "../lib/hooks";
import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { BrandIcon, CheckIcon, LinkIcon, ShareIcon } from "./icons";

/** WhatsApp / Telegram / copy-link / native share buttons for the invitation. */
export function ShareButtons({ light = false, className }: { light?: boolean; className?: string }) {
  const c = useContent();
  const { t, tl } = usePrefs();
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/`;
  const text = `${t("You're invited to the wedding of")} ${tl(c.couple.groom)} & ${tl(c.couple.bride)} — ${tl(c.event.dateLabel)}`;
  const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;

  const btn = cx(
    "inline-flex h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
    light ? "border-cream/30 text-cream hover:border-tan hover:text-tan" : "border-accent/50 text-primary hover:bg-accent/10",
  );

  return (
    <div className={cx("flex flex-wrap items-center justify-center gap-2", className)}>
      <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer">
        <BrandIcon name="WhatsApp" size={18} /> WhatsApp
      </a>
      <a
        className={btn}
        href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <BrandIcon name="Telegram" size={18} /> Telegram
      </a>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          await copyText(url);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <CheckIcon size={18} /> : <LinkIcon size={18} />}
        <span role="status">{copied ? t("Link copied!") : t("Copy link")}</span>
      </button>
      {canNativeShare && (
        <button type="button" className={btn} onClick={() => navigator.share({ title: document.title, text, url }).catch(() => {})}>
          <ShareIcon size={18} /> {t("Share")}
        </button>
      )}
    </div>
  );
}
