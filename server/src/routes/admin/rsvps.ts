/**
 *   GET    /api/admin/rsvps?attending=yes|no&wish=pending|approved|rejected&q=search
 *   GET    /api/admin/rsvps/export.csv
 *   PATCH  /api/admin/rsvps/:id   { wishStatus }
 *   DELETE /api/admin/rsvps/:id
 */
import { Router } from "express";
import type { ModerationStatus } from "../../../../shared/content.ts";
import { exec, many, one } from "../../db/index.ts";
import { handle, HttpError, intParam, oneOf } from "../../lib/http.ts";
import { toRsvp } from "../../lib/repo.ts";

export const rsvpsRouter = Router();

const STATUSES = ["pending", "approved", "rejected"] as const satisfies readonly ModerationStatus[];

async function query(filters: { attending?: unknown; wish?: unknown; q?: unknown }) {
  const where: string[] = [];
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };

  if (filters.attending === "yes" || filters.attending === "no") where.push(`attending = ${p(filters.attending)}`);
  if (STATUSES.includes(filters.wish as ModerationStatus)) where.push(`wish <> '' AND wish_status = ${p(filters.wish)}`);
  if (typeof filters.q === "string" && filters.q.trim()) {
    const like = p(`%${filters.q.trim().replace(/[\\%_]/g, "\\$&")}%`);
    where.push(`(name ILIKE ${like} OR wish ILIKE ${like} OR phone ILIKE ${like})`);
  }
  const sql = `SELECT * FROM rsvps ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC, id DESC`;
  return (await many(sql, params)).map(toRsvp);
}

rsvpsRouter.get(
  "/",
  handle(async (req, res) => {
    res.json(await query(req.query));
  }),
);

rsvpsRouter.get(
  "/export.csv",
  handle(async (_req, res) => {
    const cell = (v: unknown) => {
      let s = String(v ?? "");
      if (/^[=+\-@]/.test(s)) s = `'${s}`; // block spreadsheet formula injection
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = await query({});
    const lines = [
      ["Name", "Attending", "Guests", "Phone", "Wish", "Wish status", "Submitted"].map(cell).join(","),
      ...rows.map((r) => [r.name, r.attending, r.guests, r.phone, r.wish, r.wishStatus, r.createdAt].map(cell).join(",")),
    ];
    res
      .set("Content-Type", "text/csv; charset=utf-8")
      .set("Content-Disposition", 'attachment; filename="rsvps.csv"')
      .send("﻿" + lines.join("\r\n"));
  }),
);

rsvpsRouter.patch(
  "/:id",
  handle(async (req, res) => {
    const id = intParam(req.params.id);
    const status = oneOf(req.body?.wishStatus, STATUSES, "wishStatus");
    const row = await one("UPDATE rsvps SET wish_status = $1 WHERE id = $2 RETURNING *", [status, id]);
    if (!row) throw new HttpError(404, "Not found.");
    res.json(toRsvp(row));
  }),
);

rsvpsRouter.delete(
  "/:id",
  handle(async (req, res) => {
    const n = await exec("DELETE FROM rsvps WHERE id = $1", [intParam(req.params.id)]);
    if (n === 0) throw new HttpError(404, "Not found.");
    res.status(204).end();
  }),
);
