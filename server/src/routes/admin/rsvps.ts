/**
 *   GET    /api/:slug/admin/rsvps?attending=yes|no&wish=pending|approved|rejected&q=search
 *   GET    /api/:slug/admin/rsvps/export.csv
 *   PATCH  /api/:slug/admin/rsvps/:id   { wishStatus }
 *   DELETE /api/:slug/admin/rsvps/:id
 */
import { Router } from "express";
import type { ModerationStatus } from "../../../../shared/content.ts";
import { exec, many, one } from "../../db/index.ts";
import { handle, HttpError, intParam, oneOf } from "../../lib/http.ts";
import { getWeddingId, toRsvp } from "../../lib/repo.ts";
import type { AdminUser } from "../../middleware/auth.ts";

export const rsvpsRouter = Router({ mergeParams: true });

const STATUSES = ["pending", "approved", "rejected"] as const satisfies readonly ModerationStatus[];

async function query(wid: number, filters: { attending?: unknown; wish?: unknown; q?: unknown }) {
  const where: string[] = ["wedding_id = $1"];
  const params: unknown[] = [wid];
  const p = (v: unknown) => { params.push(v); return `$${params.length}`; };

  if (filters.attending === "yes" || filters.attending === "no") where.push(`attending = ${p(filters.attending)}`);
  if (STATUSES.includes(filters.wish as ModerationStatus)) where.push(`wish <> '' AND wish_status = ${p(filters.wish)}`);
  if (typeof filters.q === "string" && filters.q.trim()) {
    const like = p(`%${filters.q.trim().replace(/[\\%_]/g, "\\$&")}%`);
    where.push(`(name ILIKE ${like} OR wish ILIKE ${like} OR phone ILIKE ${like})`);
  }
  return (await many(`SELECT * FROM rsvps WHERE ${where.join(" AND ")} ORDER BY created_at DESC, id DESC`, params)).map(toRsvp);
}

rsvpsRouter.get("/", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  res.json(await query(wid, req.query));
}));

rsvpsRouter.get("/export.csv", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = await query(wid, {});
  const lines = [
    ["Name", "Attending", "Guests", "Phone", "Wish", "Wish status", "Submitted"].map(cell).join(","),
    ...rows.map((r) => [r.name, r.attending, r.guests, r.phone, r.wish, r.wishStatus, r.createdAt].map(cell).join(",")),
  ];
  res.set("Content-Type", "text/csv; charset=utf-8")
     .set("Content-Disposition", 'attachment; filename="rsvps.csv"')
     .send("" + lines.join("\r\n"));
}));

rsvpsRouter.patch("/:id", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  const id = intParam(req.params.id);
  const status = oneOf(req.body?.wishStatus, STATUSES, "wishStatus");
  const row = await one("UPDATE rsvps SET wish_status = $1 WHERE id = $2 AND wedding_id = $3 RETURNING *", [status, id, wid]);
  if (!row) throw new HttpError(404, "Not found.");
  res.json(toRsvp(row));
}));

rsvpsRouter.delete("/:id", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  const n = await exec("DELETE FROM rsvps WHERE id = $1 AND wedding_id = $2", [intParam(req.params.id), wid]);
  if (n === 0) throw new HttpError(404, "Not found.");
  res.status(204).end();
}));
