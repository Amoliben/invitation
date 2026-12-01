import type { L } from "../../../shared/content.ts";
import type { Lang } from "../config/i18n";

const ORDER: Lang[] = ["en", "am", "om"];

/** True if the admin entered this text in any language — the rule for showing an item at all. */
export const hasText = (l: L | null | undefined) => !!l && ORDER.some((k) => l[k]?.trim());

/** The text in the visitor's language, falling back to English, then Amharic, then Afaan Oromoo. */
export function pick(l: L | null | undefined, lang: Lang) {
  if (!l) return "";
  for (const k of [lang, ...ORDER]) {
    const v = l[k]?.trim();
    if (v) return l[k];
  }
  return "";
}
