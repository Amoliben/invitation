/** Data access helpers: row → API shape mapping and the site content document. */
import type { GuestUpload, Media, RsvpRecord, SiteContent } from "../../../shared/content.ts";
import { exec, one, type Row } from "../db/index.ts";
import { defaultContent } from "../defaultContent.ts";
import { HttpError } from "./http.ts";
import { publicUrl } from "./storage.ts";

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));

export const toMedia = (r: Row): Media => ({
  id: r.id as number,
  kind: r.kind as Media["kind"],
  url: publicUrl(r.path as string),
  originalName: r.original_name as string,
  mime: r.mime as string,
  size: r.size as number,
  createdAt: iso(r.created_at),
});

export const toRsvp = (r: Row): RsvpRecord => ({
  id: r.id as number,
  name: r.name as string,
  attending: r.attending as RsvpRecord["attending"],
  guests: r.guests as number,
  phone: r.phone as string,
  wish: r.wish as string,
  wishStatus: r.wish_status as RsvpRecord["wishStatus"],
  createdAt: iso(r.created_at),
});

export const toGuestUpload = (r: Row): GuestUpload => ({
  id: r.id as number,
  url: publicUrl(r.path as string),
  kind: r.kind as GuestUpload["kind"],
  sender: r.sender as string,
  status: r.status as GuestUpload["status"],
  size: r.size as number,
  createdAt: iso(r.created_at),
});

// ---- Site content (settings row 'site', jsonb) ----

/**
 * Site content is read on every page view, so it is cached in memory and refreshed
 * immediately when the admin saves (and at least every 30 s, in case the database was
 * edited directly). Treat the returned object as read-only.
 */
let cache: { value: SiteContent; at: number } | null = null;
const CACHE_MS = 30_000;

export async function getContent(): Promise<SiteContent> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.value;
  const row = await one<{ value: Partial<SiteContent> }>("SELECT value FROM settings WHERE key = 'site'");
  cache = { value: withDefaults(row?.value ?? {}), at: Date.now() };
  return cache.value;
}

const emptyL = () => ({ en: "", am: "", om: "" });
const isPlainObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isL = (v: unknown): v is Record<string, unknown> => isPlainObject(v) && typeof v.en === "string" && typeof v.am === "string";

/** English → Afaan Oromoo for every default text, used to translate content saved before Oromo existed. */
const OM_BY_EN = new Map<string, string>();
(function collect(v: unknown) {
  if (isL(v)) {
    if (typeof v.om === "string" && v.om && v.en) OM_BY_EN.set(v.en as string, v.om);
  } else if (Array.isArray(v)) v.forEach(collect);
  else if (isPlainObject(v)) Object.values(v).forEach(collect);
})(defaultContent);

/** Adds `om` to every translated text that lacks it (unchanged default text gets its Oromo translation). */
function fillOm(v: unknown) {
  if (isL(v)) {
    if (typeof v.om !== "string") v.om = OM_BY_EN.get(v.en as string) ?? "";
  } else if (Array.isArray(v)) v.forEach(fillOm);
  else if (isPlainObject(v)) Object.values(v).forEach(fillOm);
}

/**
 * Fills keys added in newer versions so older saved documents stay complete:
 * missing top-level keys come from the defaults, and object sections (rsvp, sections, …)
 * are merged one level deep so new fields appear with their default value.
 */
function withDefaults(stored: Partial<SiteContent>): SiteContent {
  const out: Record<string, unknown> = { ...defaultContent };
  for (const [key, value] of Object.entries(stored)) {
    const def = (defaultContent as unknown as Record<string, unknown>)[key];
    out[key] = isPlainObject(def) && isPlainObject(value) ? { ...def, ...value } : value;
  }
  const c = out as unknown as SiteContent;
  fillOm(c);
  c.locations = c.locations.map((loc) => ({ ...loc, address: loc.address ?? emptyL() }));
  c.gifts = normalizeGifts(c.gifts);
  return c;
}


/** Upgrades the old shape (one shared `bank`, accounts without bank/note) to per-account banks. */
function normalizeGifts(g: SiteContent["gifts"] & { bank?: SiteContent["gifts"]["accounts"][number]["bank"] }): SiteContent["gifts"] {
  const legacyBank = g.bank ?? emptyL();
  return {
    message: g.message ?? defaultContent.gifts.message,
    reveal: g.reveal ?? true,
    accounts: (g.accounts ?? []).map((a) => ({
      bank: a.bank ?? legacyBank,
      holder: a.holder ?? "",
      number: a.number ?? "",
      note: a.note ?? emptyL(),
    })),
  };
}

/** Account numbers: digits, spaces and dashes only (bank accounts, IBAN-length max, phone wallets). */
const ACCOUNT_NUMBER = /^[0-9][0-9 -]{3,40}$/;

function validateGifts(g: unknown) {
  const accounts = (g as SiteContent["gifts"])?.accounts;
  if (!Array.isArray(accounts)) throw new HttpError(400, "Gift accounts must be a list.");
  if (accounts.length > 20) throw new HttpError(400, "At most 20 gift accounts.");
  accounts.forEach((a, i) => {
    const n = typeof a?.number === "string" ? a.number.trim() : "";
    if (n && !ACCOUNT_NUMBER.test(n)) throw new HttpError(400, `Gift account ${i + 1}: the account number may only contain digits, spaces and dashes.`);
    if (typeof a?.holder !== "string" || a.holder.length > 100) throw new HttpError(400, `Gift account ${i + 1}: invalid account holder.`);
    a.number = n;
    a.holder = a.holder.trim();
  });
}

/** Validates top-level shape against the defaults and saves. Accepts a partial document. */
export async function saveContent(input: unknown): Promise<SiteContent> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new HttpError(400, "Content must be an object.");
  const incoming = input as Record<string, unknown>;
  const next = { ...(await getContent()) } as Record<string, unknown>;

  for (const [key, def] of Object.entries(defaultContent)) {
    if (!(key in incoming)) continue;
    const value = incoming[key];
    const sameType = Array.isArray(def) ? Array.isArray(value) : typeof value === typeof def && value !== null;
    if (!sameType) throw new HttpError(400, `Invalid value for "${key}".`);
    if (key === "gifts") validateGifts(value);
    next[key] = value;
  }

  await exec(
    `INSERT INTO settings (key, value, updated_at) VALUES ('site', $1::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [JSON.stringify(next)],
  );
  cache = null; // next read picks up the saved version
  return getContent();
}
