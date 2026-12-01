/**
 * Public API used by the wedding site.
 *   GET  /api/site            all site content
 *   POST /api/rsvp            submit an RSVP (+ wish)
 *   GET  /api/wishes          approved wishes
 *   GET  /api/guest-uploads   approved guest photos/videos
 *   POST /api/guest-uploads   guest uploads photos/videos (multipart, field "files")
 */
import fs from "node:fs";
import { Router } from "express";
import type { PublicWish } from "../../../shared/content.ts";
import { config } from "../config.ts";
import { many, one, transaction } from "../db/index.ts";
import { handle, HttpError, oneOf, str } from "../lib/http.ts";
import { getContent, toGuestUpload } from "../lib/repo.ts";
import { makeVariants, sanitizeGuestImage } from "../lib/images.ts";
import { absPath, deleteUpload, kindOf, relPath, uploader } from "../lib/storage.ts";
import { rateLimit } from "../middleware/rateLimit.ts";

export const publicRouter = Router();

publicRouter.get(
  "/site",
  handle(async (_req, res) => {
    res.set("Cache-Control", "no-cache").json(await getContent());
  }),
);

// ---- RSVP ----
const rsvpLimit = rateLimit({ windowMs: 60 * 60e3, max: 10, message: "Too many responses from this device. Please try again later." });

publicRouter.post(
  "/rsvp",
  rsvpLimit,
  handle(async (req, res) => {
    const content = await getContent();
    if (content.rsvp.closed || !content.sections.rsvp) throw new HttpError(403, "RSVP is closed.");

    const name = str(req.body?.name, 100, "Name");
    const wish = str(req.body?.wish, 1000, "Wish");
    const phone = str(req.body?.phone, 40, "Phone");
    const attending = oneOf(req.body?.attending, ["yes", "no"] as const, "attending");
    const max = content.rsvp.allowGuests ? Math.min(Math.max(content.rsvp.maxGuests, 1), 20) : 1;
    const guests = attending === "no" ? 0 : Math.min(Math.max(Number(req.body?.guests) || 1, 1), max);
    if (!name) throw new HttpError(400, "Please enter your name.");

    const wishStatus = !wish ? "approved" : content.rsvp.wishesRequireApproval ? "pending" : "approved";
    const row = await one<{ id: number }>(
      `INSERT INTO rsvps (name, attending, guests, phone, wish, wish_status, ip)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [name, attending, guests, phone, wish, wishStatus, req.ip ?? ""],
    );
    res.status(201).json({ id: row!.id, wishPending: wishStatus === "pending" });
  }),
);

publicRouter.get(
  "/wishes",
  handle(async (_req, res) => {
    const rows = await many<{ id: number; name: string; wish: string }>(
      "SELECT id, name, wish FROM rsvps WHERE wish <> '' AND wish_status = 'approved' ORDER BY created_at DESC LIMIT 500",
    );
    const wishes: PublicWish[] = rows.map((r) => ({ id: r.id, name: r.name, text: r.wish }));
    res.set("Cache-Control", "no-cache").json(wishes);
  }),
);

// ---- Guest uploads ----
const guestUpload = uploader("guest", { maxBytes: config.guestMaxUploadBytes, kinds: ["image", "video"], maxFiles: 10 });
const guestLimit = rateLimit({ windowMs: 60 * 60e3, max: 20, message: "Upload limit reached. Please try again in an hour." });

publicRouter.get(
  "/guest-uploads",
  handle(async (_req, res) => {
    const rows = await many("SELECT * FROM guest_uploads WHERE status = 'approved' ORDER BY created_at DESC");
    res.set("Cache-Control", "no-cache").json(rows.map(toGuestUpload).map(({ status: _s, ...rest }) => rest));
  }),
);

publicRouter.post(
  "/guest-uploads",
  guestLimit,
  handle(async (_req, _res, next) => {
    if (!(await getContent()).sections.guestGallery) throw new HttpError(403, "Guest uploads are closed.");
    next();
  }),
  guestUpload.array("files", 10),
  handle(async (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (files.length === 0) throw new HttpError(400, "Please choose at least one photo or video.");
    const sender = str(req.body?.sender, 80, "Name");
    const status = (await getContent()).guestGallery.requireApproval ? "pending" : "approved";

    try {
      for (const f of files) {
        if (kindOf(f.mimetype) !== "image") continue;
        const abs = absPath(relPath("guest", f.filename));
        await sanitizeGuestImage(abs);
        await makeVariants(abs);
        f.size = (await fs.promises.stat(abs)).size;
      }
      await transaction(async (db) => {
        for (const f of files) {
          await db.query(
            "INSERT INTO guest_uploads (kind, path, mime, size, sender, status, ip) VALUES ($1, $2, $3, $4, $5, $6, $7)",
            [kindOf(f.mimetype), relPath("guest", f.filename), f.mimetype, f.size, sender, status, req.ip ?? ""],
          );
        }
      });
    } catch (err) {
      for (const f of files) deleteUpload(relPath("guest", f.filename)); // don't leave orphan files
      throw err;
    }
    res.status(201).json({ count: files.length, pending: status === "pending" });
  }),
);
