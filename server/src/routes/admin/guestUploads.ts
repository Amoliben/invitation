/**
 * Guest upload moderation scoped to a wedding.
 *   GET    /api/:slug/admin/guest-uploads?status=pending|approved|rejected
 *   PATCH  /api/:slug/admin/guest-uploads/:id   { status }
 *   POST   /api/:slug/admin/guest-uploads/:id/to-gallery
 *   DELETE /api/:slug/admin/guest-uploads/:id
 */
import { Router } from "express";
import { many, one } from "../../db/index.ts";
import { handle, HttpError, intParam, oneOf } from "../../lib/http.ts";
import { getContent, getWeddingId, saveContent, toGuestUpload } from "../../lib/repo.ts";
import { deleteUpload, publicUrl } from "../../lib/storage.ts";
import type { AdminUser } from "../../middleware/auth.ts";

export const guestUploadsRouter = Router({ mergeParams: true });

const STATUSES = ["pending", "approved", "rejected"] as const;

guestUploadsRouter.get("/", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  const status = req.query.status;
  const rows = STATUSES.includes(status as (typeof STATUSES)[number])
    ? await many("SELECT * FROM guest_uploads WHERE wedding_id = $1 AND status = $2 ORDER BY id DESC", [wid, status])
    : await many("SELECT * FROM guest_uploads WHERE wedding_id = $1 ORDER BY id DESC", [wid]);
  res.json(rows.map(toGuestUpload));
}));

guestUploadsRouter.patch("/:id", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  const id = intParam(req.params.id);
  const status = oneOf(req.body?.status, STATUSES, "status");
  const row = await one("UPDATE guest_uploads SET status = $1 WHERE id = $2 AND wedding_id = $3 RETURNING *", [status, id, wid]);
  if (!row) throw new HttpError(404, "Not found.");
  res.json(toGuestUpload(row));
}));

guestUploadsRouter.post("/:id/to-gallery", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  const row = await one("SELECT * FROM guest_uploads WHERE id = $1 AND wedding_id = $2", [intParam(req.params.id), wid]);
  if (!row) throw new HttpError(404, "Not found.");
  const upload = toGuestUpload(row);
  const content = await getContent(user.weddingSlug);
  if (!content.gallery.some((g) => g.url === upload.url)) {
    await saveContent(user.weddingSlug, { gallery: [...content.gallery, { url: upload.url, kind: upload.kind }] });
  }
  res.json({ ok: true });
}));

guestUploadsRouter.delete("/:id", handle(async (req, res) => {
  const user = res.locals.user as AdminUser;
  const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);
  const id = intParam(req.params.id);
  const row = await one<{ path: string }>("DELETE FROM guest_uploads WHERE id = $1 AND wedding_id = $2 RETURNING path", [id, wid]);
  if (!row) throw new HttpError(404, "Not found.");
  const usedInGallery = (await getContent(user.weddingSlug)).gallery.some((g) => g.url === publicUrl(row.path));
  if (!usedInGallery) deleteUpload(row.path);
  res.status(204).end();
}));
