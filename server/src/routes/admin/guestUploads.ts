/**
 * Moderation of photos/videos uploaded by guests.
 *   GET    /api/admin/guest-uploads?status=pending|approved|rejected
 *   PATCH  /api/admin/guest-uploads/:id   { status }
 *   POST   /api/admin/guest-uploads/:id/to-gallery   copy into the main gallery
 *   DELETE /api/admin/guest-uploads/:id
 */
import { Router } from "express";
import { many, one } from "../../db/index.ts";
import { handle, HttpError, intParam, oneOf } from "../../lib/http.ts";
import { getContent, saveContent, toGuestUpload } from "../../lib/repo.ts";
import { deleteUpload, publicUrl } from "../../lib/storage.ts";

export const guestUploadsRouter = Router();

const STATUSES = ["pending", "approved", "rejected"] as const;

guestUploadsRouter.get(
  "/",
  handle(async (req, res) => {
    const status = req.query.status;
    const rows = STATUSES.includes(status as (typeof STATUSES)[number])
      ? await many("SELECT * FROM guest_uploads WHERE status = $1 ORDER BY id DESC", [status])
      : await many("SELECT * FROM guest_uploads ORDER BY id DESC");
    res.json(rows.map(toGuestUpload));
  }),
);

guestUploadsRouter.patch(
  "/:id",
  handle(async (req, res) => {
    const id = intParam(req.params.id);
    const status = oneOf(req.body?.status, STATUSES, "status");
    const row = await one("UPDATE guest_uploads SET status = $1 WHERE id = $2 RETURNING *", [status, id]);
    if (!row) throw new HttpError(404, "Not found.");
    res.json(toGuestUpload(row));
  }),
);

guestUploadsRouter.post(
  "/:id/to-gallery",
  handle(async (req, res) => {
    const row = await one("SELECT * FROM guest_uploads WHERE id = $1", [intParam(req.params.id)]);
    if (!row) throw new HttpError(404, "Not found.");
    const upload = toGuestUpload(row);
    const content = await getContent();
    if (!content.gallery.some((g) => g.url === upload.url)) {
      await saveContent({ gallery: [...content.gallery, { url: upload.url, kind: upload.kind }] });
    }
    res.json({ ok: true });
  }),
);

guestUploadsRouter.delete(
  "/:id",
  handle(async (req, res) => {
    const id = intParam(req.params.id);
    const row = await one<{ path: string }>("DELETE FROM guest_uploads WHERE id = $1 RETURNING path", [id]);
    if (!row) throw new HttpError(404, "Not found.");
    // Keep the file if it was copied into the gallery.
    const usedInGallery = (await getContent()).gallery.some((g) => g.url === publicUrl(row.path));
    if (!usedInGallery) deleteUpload(row.path);
    res.status(204).end();
  }),
);

