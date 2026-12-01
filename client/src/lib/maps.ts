import type { L } from "../../../shared/content.ts";
import { safeHref } from "./api";

type Loc = { query: string; url: string; address: L };

/**
 * What to search for on the map: the coordinates the admin entered, otherwise the address
 * (any language). Never the label alone — "Church" would pin a random church.
 */
export function placeQuery(l: Loc) {
  if (l.query.trim()) return l.query.trim();
  return [l.address.en, l.address.am, l.address.om].map((s) => s?.trim()).find(Boolean) ?? "";
}

/** A location is shown if it can be found on a map: coordinates, an address, or a share link. */
export const isMappable = (l: Loc) => !!placeQuery(l) || !!safeHref(l.url);

export const mapEmbedUrl = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`;

/** The couple's share link if set, otherwise a search for the coordinates/address. */
export const mapOpenUrl = (l: Loc) => safeHref(l.url) ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeQuery(l))}`;

/** Turn-by-turn directions from the guest's location; falls back to the share link. */
export const directionsUrl = (l: Loc) => {
  const q = placeQuery(l);
  return q ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}` : (safeHref(l.url) ?? "");
};
