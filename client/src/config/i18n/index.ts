/** Languages offered on the site. English is the source language; the others translate it. */
import { am } from "./am";
import { om } from "./om";

export type Lang = "en" | "am" | "om";

export const LANGUAGES: { code: Lang; name: string; short: string }[] = [
  { code: "en", name: "English", short: "EN" },
  { code: "am", name: "አማርኛ", short: "አማ" },
  { code: "om", name: "Afaan Oromoo", short: "OM" },
];

export const isLang = (v: unknown): v is Lang => LANGUAGES.some((l) => l.code === v);

/** UI dictionaries, keyed by the exact English text. */
export const dictionaries: Record<Exclude<Lang, "en">, Record<string, string>> = { am, om };

// Oromo calendar words (Gregorian calendar).
export const OM_MONTHS = ["Amajjii", "Guraandhala", "Bitootessa", "Ebla", "Caamsaa", "Waxabajjii", "Adoolessa", "Hagayya", "Fulbaana", "Onkoloolessa", "Sadaasa", "Muddee"];
export const OM_WEEKDAYS = ["Dilbata", "Wiixata", "Kibxata", "Roobii", "Kamiisa", "Jimaata", "Sanbata"];
