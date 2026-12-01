/**
 * Image optimisation (sharp).
 *
 * For every uploaded photo we write WebP copies at fixed widths next to the original:
 *   media/123-abc.jpg → media/123-abc.w640.webp, .w1280.webp, .w1920.webp
 * The client builds a srcset from that naming convention, so phones download
 * a small file and desktops a sharp one — the original is never upscaled.
 *
 * Guest photos are also re-encoded in place: auto-rotated and stripped of EXIF
 * metadata (GPS location, camera serials) before anyone else can see them.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { config } from "../config.ts";
import { HttpError } from "./http.ts";

export const WIDTHS = [640, 1280, 1920, 2560] as const;
const OPTIMISABLE = /\.(jpe?g|png|webp|avif)$/i;
const VARIANT = /\.w\d+\.webp$/i;

sharp.cache(false); // files change on disk; don't hold stale data in memory

export const variantPath = (abs: string, w: number) => abs.replace(OPTIMISABLE, `.w${w}.webp`);
export const isOptimisable = (file: string) => OPTIMISABLE.test(file) && !VARIANT.test(file);

const unreadable = () => new HttpError(415, "This image could not be read. Please upload a JPG, PNG or WebP photo.");

/** Writes the WebP size variants for one image. */
export async function makeVariants(abs: string) {
  if (!isOptimisable(abs)) return;
  try {
    for (const w of WIDTHS) {
      await sharp(abs, { failOn: "none" })
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toFile(variantPath(abs, w));
    }
  } catch {
    throw unreadable();
  }
}

/** Re-encodes a guest photo in place: fixes rotation, caps size, removes all metadata. */
export async function sanitizeGuestImage(abs: string) {
  if (!isOptimisable(abs)) return;
  const img = sharp(abs, { failOn: "none" }).rotate().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true });
  const ext = path.extname(abs).toLowerCase();
  const encoded =
    ext === ".png" ? img.png() : ext === ".webp" ? img.webp({ quality: 88 }) : ext === ".avif" ? img.avif({ quality: 60 }) : img.jpeg({ quality: 88, mozjpeg: true });
  let buf: Buffer;
  try {
    buf = await encoded.toBuffer(); // sharp omits metadata unless .withMetadata() is called
  } catch {
    throw unreadable();
  }
  await fs.promises.writeFile(abs, buf);
}

/** Removes the size variants of an image (used when the original is deleted). */
export function variantFiles(abs: string) {
  return isOptimisable(abs) ? WIDTHS.map((w) => variantPath(abs, w)) : [];
}

/** Generates any missing variants for files already on disk (e.g. after an upgrade). Runs in the background. */
export async function backfillVariants() {
  let made = 0;
  for (const bucket of ["media", "guest"]) {
    const dir = path.join(config.uploadDir, bucket);
    const files = await fs.promises.readdir(dir).catch(() => [] as string[]);
    for (const f of files) {
      if (!isOptimisable(f)) continue;
      const abs = path.join(dir, f);
      if (WIDTHS.every((w) => fs.existsSync(variantPath(abs, w)))) continue;
      try {
        await makeVariants(abs);
        made++;
      } catch (err) {
        console.warn(`[images] could not optimise ${bucket}/${f}:`, (err as Error).message);
      }
    }
  }
  if (made) console.log(`[images] generated variants for ${made} existing image(s)`);
}

// ---- Link-preview image (WhatsApp / Telegram / Facebook) ----

const OG_DIR = path.join(config.uploadDir, "cache");
fs.mkdirSync(OG_DIR, { recursive: true });

/**
 * Returns a 1200×630 JPEG for link previews, cropped from a local upload.
 * Cached per source file. Returns null for remote images (they are linked directly).
 */
export async function ogImage(sourceUrl: string): Promise<string | null> {
  const m = sourceUrl.match(/^\/uploads\/((?:media|guest)\/[\w.-]+)$/);
  if (!m || !isOptimisable(m[1])) return null;
  const src = path.resolve(config.uploadDir, m[1]);
  if (!src.startsWith(config.uploadDir + path.sep) || !fs.existsSync(src)) return null;

  const out = path.join(OG_DIR, `og-${path.basename(src).replace(OPTIMISABLE, "")}.jpg`);
  if (!fs.existsSync(out)) {
    await sharp(src, { failOn: "none" }).rotate().resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 85, mozjpeg: true }).toFile(out);
  }
  return out;
}
