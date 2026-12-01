/**
 * Media library (images, videos, audio) used across the site.
 *   GET    /api/admin/media?kind=image|video|audio
 *   POST   /api/admin/media          multipart, field "files" (up to 20)
 *   DELETE /api/admin/media/:id      409 if still used by site content, unless ?force=1
 */
import { Router } from "express";
import { config } from "../../config.ts";
import { exec, many, one, transaction } from "../../db/index.ts";
import { handle, HttpError, intParam } from "../../lib/http.ts";
import { getContent, toMedia } from "../../lib/repo.ts";
import { makeVariants } from "../../lib/images.ts";
import { absPath, deleteUpload, kindOf, publicUrl, relPath, uploader } from "../../lib/storage.ts";

export const mediaRouter = Router();

const upload = uploader("media", { maxBytes: config.maxUploadBytes, kinds: ["image", "video", "audio"] });

mediaRouter.get(
  "/",
  handle(async (req, res) => {
    const kind = req.query.kind;
    const rows =
      kind === "image" || kind === "video" || kind === "audio"
        ? await many("SELECT * FROM media WHERE kind = $1 ORDER BY id DESC", [kind])
        : await many("SELECT * FROM media ORDER BY id DESC");
    res.json(rows.map(toMedia));
  }),
);

mediaRouter.post(
  "/",
  upload.array("files", 20),
  handle(async (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (files.length === 0) throw new HttpError(400, "No files received.");
    try {
      for (const f of files) if (kindOf(f.mimetype) === "image") await makeVariants(absPath(relPath("media", f.filename)));
      const created = await transaction(async (db) => {
        const out = [];
        for (const f of files) {
          const { rows } = await db.query(
            "INSERT INTO media (kind, path, original_name, mime, size) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [kindOf(f.mimetype), relPath("media", f.filename), f.originalname.slice(0, 200), f.mimetype, f.size],
          );
          out.push(toMedia(rows[0]));
        }
        return out;
      });
      res.status(201).json(created);
    } catch (err) {
      for (const f of files) deleteUpload(relPath("media", f.filename)); // don't leave orphan files
      throw err;
    }
  }),
);

mediaRouter.delete(
  "/:id",
  handle(async (req, res) => {
    const id = intParam(req.params.id);
    const row = await one<{ path: string }>("SELECT path FROM media WHERE id = $1", [id]);
    if (!row) throw new HttpError(404, "Not found.");

    const inUse = JSON.stringify(await getContent()).includes(publicUrl(row.path));
    if (inUse && req.query.force !== "1") throw new HttpError(409, "This file is used on the site. Remove it from the content first, or delete anyway.");

    await exec("DELETE FROM media WHERE id = $1", [id]);
    deleteUpload(row.path);
    res.status(204).end();
  }),
);
