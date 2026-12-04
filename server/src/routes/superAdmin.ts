/**
 * Super-admin API — only accessible to users with wedding_id = NULL.
 *
 *   GET    /api/super/weddings                — list all weddings
 *   GET    /api/super/weddings/:id            — single wedding detail
 *   PATCH  /api/super/weddings/:id            — update status/sub_status
 *   DELETE /api/super/weddings/:id            — delete a wedding
 *   GET    /api/super/stats                   — global stats
 */
import { Router } from "express";
import { exec, many, one } from "../db/index.ts";
import { handle, HttpError, intParam, oneOf } from "../lib/http.ts";
import { requireAdmin, requireSuperAdmin } from "../middleware/auth.ts";

export const superAdminRouter = Router();

superAdminRouter.use(requireAdmin);
superAdminRouter.use(requireSuperAdmin);

// ---- List all weddings ----
superAdminRouter.get("/weddings", handle(async (_req, res) => {
  const rows = await many(
    `SELECT w.id, w.slug, w.status, w.owner_name, w.owner_email, w.owner_phone,
            w.sub_status, w.sub_paid_at, w.created_at, w.updated_at,
            (SELECT COUNT(*)::int FROM rsvps r WHERE r.wedding_id = w.id) AS rsvp_count
     FROM weddings w ORDER BY w.created_at DESC`,
  );
  res.json(rows);
}));

// ---- Single wedding ----
superAdminRouter.get("/weddings/:id", handle(async (req, res) => {
  const id = intParam(req.params.id);
  const row = await one(
    `SELECT w.*, (SELECT COUNT(*)::int FROM rsvps r WHERE r.wedding_id = w.id) AS rsvp_count
     FROM weddings w WHERE w.id = $1`,
    [id],
  );
  if (!row) throw new HttpError(404, "Not found.");
  res.json(row);
}));

// ---- Update wedding ----
const WEDDING_STATUSES = ["active", "suspended"] as const;
const SUB_STATUSES = ["unpaid", "paid", "suspended"] as const;

superAdminRouter.patch("/weddings/:id", handle(async (req, res) => {
  const id = intParam(req.params.id);
  const fields: string[] = [];
  const params: unknown[] = [];
  const p = (v: unknown) => { params.push(v); return `$${params.length}`; };

  if (req.body?.status !== undefined) {
    const s = oneOf(req.body.status, WEDDING_STATUSES, "status");
    fields.push(`status = ${p(s)}`);
  }
  if (req.body?.sub_status !== undefined) {
    const s = oneOf(req.body.sub_status, SUB_STATUSES, "sub_status");
    fields.push(`sub_status = ${p(s)}`);
    if (s === "paid") fields.push(`sub_paid_at = ${p(new Date().toISOString())}`);
  }
  if (!fields.length) throw new HttpError(400, "Nothing to update.");

  fields.push(`updated_at = now()`);
  params.push(id);
  const row = await one(`UPDATE weddings SET ${fields.join(", ")} WHERE id = $${params.length} RETURNING *`, params);
  if (!row) throw new HttpError(404, "Not found.");
  res.json(row);
}));

// ---- Delete wedding ----
superAdminRouter.delete("/weddings/:id", handle(async (req, res) => {
  const id = intParam(req.params.id);
  const n = await exec("DELETE FROM weddings WHERE id = $1", [id]);
  if (n === 0) throw new HttpError(404, "Not found.");
  res.status(204).end();
}));

// ---- Global stats ----
superAdminRouter.get("/stats", handle(async (_req, res) => {
  const stats = await one<Record<string, number>>(
    `SELECT
      (SELECT COUNT(*)::int FROM weddings)                                  AS total_weddings,
      (SELECT COUNT(*)::int FROM weddings WHERE sub_status = 'paid')        AS paid_weddings,
      (SELECT COUNT(*)::int FROM weddings WHERE sub_status = 'unpaid')      AS unpaid_weddings,
      (SELECT COUNT(*)::int FROM weddings WHERE status = 'suspended')       AS suspended_weddings,
      (SELECT COUNT(*)::int FROM rsvps)                                     AS total_rsvps,
      (SELECT COUNT(*)::int FROM chapa_transactions WHERE status = 'success') AS total_payments`,
  );
  res.json(stats);
}));
