import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import type { MediaKind } from "../../../shared/content.ts";
import { config } from "../config.ts";
import { HttpError } from "./http.ts";
import { variantFiles } from "./images.ts";

/**
 * Whitelist of accepted upload types → saved file extension.
 * We choose the extension (never the uploader), so files are always served back
 * with a safe, predictable Content-Type. SVG/HTML are never accepted.
 */
const TYPES: Record<string, { ext: string; kind: MediaKind }> = {
  "image/jpeg": { ext: ".jpg", kind: "image" },
  "image/png": { ext: ".png", kind: "image" },
  "image/webp": { ext: ".webp", kind: "image" },
  "image/gif": { ext: ".gif", kind: "image" },
  "image/avif": { ext: ".avif", kind: "image" },
  "video/mp4": { ext: ".mp4", kind: "video" },
  "video/webm": { ext: ".webm", kind: "video" },
  "video/quicktime": { ext: ".mov", kind: "video" },
  "audio/mpeg": { ext: ".mp3", kind: "audio" },
  "audio/mp4": { ext: ".m4a", kind: "audio" },
  "audio/x-m4a": { ext: ".m4a", kind: "audio" },
  "audio/aac": { ext: ".aac", kind: "audio" },
  "audio/ogg": { ext: ".ogg", kind: "audio" },
  "audio/wav": { ext: ".wav", kind: "audio" },
};

export const kindOf = (mime: string): MediaKind => TYPES[mime]!.kind;

/** Sub-folders of the upload dir. */
export type Bucket = "media" | "guest";

for (const bucket of ["media", "guest"] satisfies Bucket[]) {
  fs.mkdirSync(path.join(config.uploadDir, bucket), { recursive: true });
}

export function uploader(bucket: Bucket, opts: { maxBytes: number; kinds: MediaKind[]; maxFiles?: number }) {
  return multer({
    storage: multer.diskStorage({
      destination: path.join(config.uploadDir, bucket),
      filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${TYPES[file.mimetype]!.ext}`),
    }),
    limits: { fileSize: opts.maxBytes, files: opts.maxFiles ?? 20 },
    fileFilter: (_req, file, cb) => {
      const type = TYPES[file.mimetype];
      if (!type || !opts.kinds.includes(type.kind)) {
        cb(new HttpError(415, `Unsupported file type: ${file.mimetype || "unknown"}. Allowed: ${opts.kinds.join(", ")}.`));
        return;
      }
      cb(null, true);
    },
  });
}

/** DB stores "media/123-abc.jpg"; the public URL is "/uploads/media/123-abc.jpg". */
export const relPath = (bucket: Bucket, filename: string) => `${bucket}/${filename}`;
export const publicUrl = (rel: string) => `/uploads/${rel}`;

export const absPath = (rel: string) => path.resolve(config.uploadDir, rel);

/** Deletes one stored upload and its image size variants. Refuses any path outside the upload dir. */
export function deleteUpload(rel: string) {
  const full = absPath(rel);
  if (!full.startsWith(config.uploadDir + path.sep)) return;
  for (const f of [full, ...variantFiles(full)]) fs.promises.unlink(f).catch(() => {});
}
