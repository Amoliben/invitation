import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import compression from "compression";
import express from "express";
import { config } from "./config.ts";
import { pool } from "./db/index.ts";
import { migrate } from "./db/migrate.ts";
import { seed } from "./db/seed.ts";
import { errorHandler, handle } from "./lib/http.ts";
import { backfillVariants, ogImage } from "./lib/images.ts";
import { getContent } from "./lib/repo.ts";
import { headTags, injectHead, seoInfo, siteDataTag } from "./lib/seo.ts";
import { adminRouter } from "./routes/admin/index.ts";
import { publicRouter } from "./routes/public.ts";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", "loopback"); // correct client IPs behind nginx/caddy on the same host
// gzip/brotli for HTML, JS, CSS and JSON (images and video are already compressed and are skipped)
// Brotli quality 5: ~same size as the maximum (11) at a fraction of the CPU per request.
app.use(compression({ brotli: { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } } }));

/**
 * Content-Security-Policy: scripts and fonts only from this site; the map
 * iframe from Google; photos/videos may come from this site or any https URL the admin pastes.
 */
const csp = (secure: boolean) =>
  [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "frame-src https://www.google.com https://maps.google.com",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(secure ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Content-Security-Policy", csp(req.secure));
  res.setHeader("X-Frame-Options", "DENY"); // older browsers; CSP frame-ancestors covers modern ones
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  if (req.secure) res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

// ---- Uploaded files (supports HTTP range requests, so videos can seek) ----
app.use(
  "/uploads",
  express.static(config.uploadDir, {
    maxAge: "30d",
    immutable: true,
    index: false,
    setHeaders: (res) => res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox"),
  }),
);

// ---- API ----
app.use("/api", express.json({ limit: "2mb" }));
app.use("/api", publicRouter);
app.use("/api/admin", adminRouter);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found." });
});
app.use(errorHandler);

// ---- Link-preview image: 1200×630 JPEG cropped from the SEO image (or hero) ----
app.get(
  "/og-image.jpg",
  handle(async (_req, res) => {
    const src = seoInfo(await getContent()).imageSource;
    const file = src ? await ogImage(src) : null;
    if (file) return res.set("Cache-Control", "public, max-age=3600").sendFile(file);
    if (/^https?:\/\//.test(src)) return res.redirect(src);
    res.status(404).end();
  }),
);

// ---- Built client (production) ----
// index.html is served with server-rendered <head> tags so link previews show the couple's details.
const indexFile = path.join(config.clientDist, "index.html");
if (fs.existsSync(indexFile)) {
  const template = fs.readFileSync(indexFile, "utf8");
  const page = handle(async (req, res) => {
    const content = await getContent();
    const head = headTags(content, req) + (req.path.startsWith("/admin") ? "" : "\n    " + siteDataTag(content));
    res.set("Cache-Control", "no-cache").type("html").send(injectHead(template, head));
  });
  app.get("/", page);
  // Vite file names contain a content hash, so they can be cached for a year.
  app.use("/assets", express.static(path.join(config.clientDist, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
  app.use(express.static(config.clientDist, { index: false, maxAge: "1h" }));
  app.get("*", page);
}

// ---- Start: migrate → seed → listen ----
try {
  await migrate();
  await seed();
} catch (err) {
  console.error("[db] could not prepare the database. Is PostgreSQL running and DATABASE_URL correct?");
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}

const server = app.listen(config.port, () => {
  console.log(`[server] http://localhost:${config.port}`);
  backfillVariants().catch((err) => console.warn("[images] backfill failed:", err));
});

const shutdown = () => {
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5000).unref();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
