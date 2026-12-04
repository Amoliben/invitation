/** Data access helpers: row → API shape mapping and the site content document. */
import type { GuestUpload, Media, RsvpRecord, SiteContent } from "../../../shared/content.ts";
import { exec, many, one, type Row } from "../db/index.ts";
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

// ---- Wedding lookup ----

export async function getWeddingId(slug: string): Promise<number> {
  const row = await one<{ id: number; status: string }>("SELECT id, status FROM weddings WHERE slug = $1", [slug]);
  if (!row) throw new HttpError(404, "Wedding not found.");
  if (row.status === "suspended") throw new HttpError(403, "This wedding site is currently unavailable.");
  return row.id;
}

export async function getWeddingById(id: number): Promise<{ id: number; slug: string; status: string } | null> {
  return one<{ id: number; slug: string; status: string }>("SELECT id, slug, status FROM weddings WHERE id = $1", [id]);
}

export async function listWeddings() {
  return many<{
    id: number; slug: string; status: string;
    owner_name: string; owner_email: string; owner_phone: string;
    sub_status: string; sub_paid_at: string | null;
    created_at: string; updated_at: string;
  }>(
    `SELECT id, slug, status, owner_name, owner_email, owner_phone,
            sub_status, sub_paid_at, created_at, updated_at
     FROM weddings ORDER BY created_at DESC`,
  );
}

// ---- Site content (wedding jsonb content column) ----

/** Per-slug in-memory cache. */
const contentCache = new Map<string, { value: SiteContent; at: number }>();
const CACHE_MS = 30_000;

export async function getContent(slug: string): Promise<SiteContent> {
  const cached = contentCache.get(slug);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;
  const row = await one<{ content: Partial<SiteContent> }>("SELECT content FROM weddings WHERE slug = $1", [slug]);
  if (!row) throw new HttpError(404, "Wedding not found.");
  const value = withDefaults(row.content ?? {});
  contentCache.set(slug, { value, at: Date.now() });
  return value;
}

export function invalidateContentCache(slug: string) {
  contentCache.delete(slug);
}

const emptyL = () => ({ en: "", am: "", om: "" });
const isPlainObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isL = (v: unknown): v is Record<string, unknown> => isPlainObject(v) && typeof v.en === "string" && typeof v.am === "string";

const OM_BY_EN = new Map<string, string>();
(function collect(v: unknown) {
  if (isL(v)) {
    if (typeof v.om === "string" && v.om && v.en) OM_BY_EN.set(v.en as string, v.om);
  } else if (Array.isArray(v)) v.forEach(collect);
  else if (isPlainObject(v)) Object.values(v).forEach(collect);
})(defaultContent);

function fillOm(v: unknown) {
  if (isL(v)) {
    if (typeof v.om !== "string") v.om = OM_BY_EN.get(v.en as string) ?? "";
  } else if (Array.isArray(v)) v.forEach(fillOm);
  else if (isPlainObject(v)) Object.values(v).forEach(fillOm);
}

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

export async function saveContent(slug: string, input: unknown): Promise<SiteContent> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new HttpError(400, "Content must be an object.");
  const incoming = input as Record<string, unknown>;
  const next = { ...(await getContent(slug)) } as Record<string, unknown>;

  for (const [key, def] of Object.entries(defaultContent)) {
    if (!(key in incoming)) continue;
    const value = incoming[key];
    const sameType = Array.isArray(def) ? Array.isArray(value) : typeof value === typeof def && value !== null;
    if (!sameType) throw new HttpError(400, `Invalid value for "${key}".`);
    if (key === "gifts") validateGifts(value);
    next[key] = value;
  }

  await exec(
    `UPDATE weddings SET content = $1::jsonb, updated_at = now() WHERE slug = $2`,
    [JSON.stringify(next), slug],
  );
  invalidateContentCache(slug);
  return getContent(slug);
}

// ---- Create a new wedding ----

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,60}[a-z0-9]$/;

export async function createWedding(slug: string): Promise<{ id: number; slug: string }> {
  if (!SLUG_RE.test(slug)) throw new HttpError(400, "Slug must be 3–62 lowercase letters, numbers or hyphens, starting and ending with a letter or number.");
  const existing = await one<{ id: number }>("SELECT id FROM weddings WHERE slug = $1", [slug]);
  if (existing) throw new HttpError(409, `The slug "${slug}" is already taken.`);
  const row = await one<{ id: number; slug: string }>(
    "INSERT INTO weddings (slug, content) VALUES ($1, $2::jsonb) RETURNING id, slug",
    [slug, JSON.stringify(defaultContent)],
  );
  return row!;
}
