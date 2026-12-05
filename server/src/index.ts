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
import { getContent, getWeddingId, listWeddings } from "./lib/repo.ts";
import { headTags, injectHead, seoInfo, siteDataTag, baseUrl } from "./lib/seo.ts";
import { adminRouter } from "./routes/admin/index.ts";
import { publicRouter } from "./routes/public.ts";
import { registerRouter } from "./routes/register.ts";
import { superAdminRouter } from "./routes/superAdmin.ts";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", "loopback");
app.use(compression({ brotli: { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } } }));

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
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  if (req.secure) res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

// ---- Static: uploaded files ----
app.use(
  "/uploads",
  express.static(config.uploadDir, {
    maxAge: "30d",
    immutable: true,
    index: false,
    setHeaders: (res) => res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox"),
  }),
);

// ---- API: registration & payment (global, no slug) ----
app.use("/api", express.json({ limit: "2mb" }));
app.use("/api", registerRouter);
app.use("/api/super", superAdminRouter);

// ---- API: slug-scoped ----
app.use("/api/:slug", publicRouter);
app.use("/api/:slug/admin", adminRouter);
app.use("/api/:slug", (_req, res) => res.status(404).json({ error: "Not found." }));
app.use(errorHandler);

// ---- OG image per wedding ----
app.get("/:slug/og-image.jpg", handle(async (req, res) => {
  const { slug } = req.params;
  try {
    const content = await getContent(slug);
    const src = seoInfo(content).imageSource;
    const file = src ? await ogImage(src) : null;
    if (file) return res.set("Cache-Control", "public, max-age=3600").sendFile(file);
    if (/^https?:\/\//.test(src)) return res.redirect(src);
  } catch { /* wedding not found */ }
  res.status(404).end();
}));

// ---- Built React client ----
const indexFile = path.join(config.clientDist, "index.html");

if (fs.existsSync(indexFile)) {
  const template = fs.readFileSync(indexFile, "utf8");

  // Landing page — inject a minimal head with no couple data
  const landingHead = [
    `<title>Wedding Invitations — Create Your Beautiful Online Invitation</title>`,
    `<meta name="description" content="Create a stunning wedding invitation website for your special day. RSVP, photo gallery, love story and more." />`,
    `<meta property="og:title" content="Wedding Invitations — Create Your Beautiful Online Invitation" />`,
    `<meta property="og:type" content="website" />`,
  ].join("\n    ");

  app.get("/", (_req, res) => {
    res.set("Cache-Control", "no-cache").type("html").send(injectHead(template, landingHead));
  });

  // Couple wedding page — /:slug and /:slug/*
  const weddingPage = handle(async (req, res) => {
    const { slug } = req.params;
    try {
      const content = await getContent(slug);
      const isAdmin = req.path.endsWith("/admin") || req.path.includes("/admin/");
      const head = headTags(content, req, slug) + (isAdmin ? "" : "\n    " + siteDataTag(content));
      res.set("Cache-Control", "no-cache").type("html").send(injectHead(template, head));
    } catch {
      // Wedding not found — serve the landing page
      res.set("Cache-Control", "no-cache").type("html").send(injectHead(template, landingHead));
    }
  });

  // Assets cached forever (hashed filenames)
  app.use("/assets", express.static(path.join(config.clientDist, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
  app.use(express.static(config.clientDist, { index: false, maxAge: "1h" }));

  // Slug-based routes
  app.get("/:slug", weddingPage);
  app.get("/:slug/*", weddingPage);

  // Fallback for anything else (404 on unknown paths lands on landing)
  app.get("*", (_req, res) => {
    res.set("Cache-Control", "no-cache").type("html").send(injectHead(template, landingHead));
  });
}

// ---- Start ----
try {
  await migrate();
  await seed();
} catch (err) {
  console.error("[db] could not prepare the database. Is PostgreSQL running and DATABASE_URL correct?");
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}

const server = app.listen(config.port, "127.0.0.1", () => {
  console.log(`[server] http://127.0.0.1:${config.port}`);
  backfillVariants().catch((err) => console.warn("[images] backfill failed:", err));
});

const shutdown = () => {
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5000).unref();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
