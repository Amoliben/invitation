import { one } from "../db/index.ts";
import { readToken } from "../lib/auth.ts";
import { handle, HttpError } from "../lib/http.ts";

export interface AdminUser {
  id: number;
  email: string;
  tokenVersion: number;
  weddingId: number | null;  // null = super admin
  weddingSlug: string;       // current wedding slug from URL
}

/** Requires a valid admin Bearer token. Sets res.locals.user (with weddingSlug from URL param). */
export const requireAdmin = handle(async (req, res, next) => {
  const header = req.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = token ? readToken(token) : null;
  const row = payload
    ? await one<{ id: number; email: string; token_version: number; wedding_id: number | null }>(
        `SELECT id, email, token_version, wedding_id FROM users WHERE id = $1`,
        [payload.sub],
      )
    : undefined;

  if (!payload || !row || row.token_version !== payload.v) {
    res.status(401).json({ error: "Please sign in." });
    return;
  }

  // Slug comes from the URL param (set by mergeParams: true in routers)
  const slug: string = (req.params as Record<string, string>).slug ?? "";

  // If the user is scoped to a wedding, make sure the slug matches
  if (row.wedding_id !== null && slug) {
    const wedding = await one<{ slug: string; sub_status: string }>(
      "SELECT slug, sub_status FROM weddings WHERE id = $1",
      [row.wedding_id],
    );
    if (!wedding || wedding.slug !== slug) {
      res.status(403).json({ error: "Access denied." });
      return;
    }
    // Allow auth routes and payment routes through even if unpaid
    const isPayPath = req.path.startsWith("/pay") || req.path.startsWith("/auth");
    if (wedding.sub_status !== "paid" && !isPayPath) {
      res.status(402).json({ error: "subscription_required", slug });
      return;
    }
  }

  res.locals.user = {
    id: row.id,
    email: row.email,
    tokenVersion: row.token_version,
    weddingId: row.wedding_id,
    weddingSlug: slug || "",
  } satisfies AdminUser;

  next();
});

/** Super-admin only middleware (wedding_id IS NULL). */
export const requireSuperAdmin = handle(async (_req, res, next) => {
  const user = res.locals.user as AdminUser;
  if (user.weddingId !== null) {
    throw new HttpError(403, "Super admin access required.");
  }
  next();
});
