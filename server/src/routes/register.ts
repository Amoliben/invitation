/**
 * Public registration & payment flow.
 *
 *   POST /api/register              — create wedding + owner user
 *   GET  /api/register/check-slug   — check slug availability
 *   POST /api/:slug/pay/init        — activate subscription (bypass Chapa for now)
 *   GET  /api/:slug/pay/status      — check payment status
 *   POST /api/pay/webhook           — Chapa webhook (for future use)
 */
import { Router } from "express";
import { config } from "../config.ts";
import { exec, one } from "../db/index.ts";
import { hashPassword, createToken } from "../lib/auth.ts";
import { handle, HttpError, str } from "../lib/http.ts";
import { defaultContent } from "../defaultContent.ts";
import { rateLimit } from "../middleware/rateLimit.ts";

export const registerRouter = Router();

// ── Unified login endpoint ───────────────────────────────────────────────────
// POST /api/login  → { token, redirect }

const loginLimit = rateLimit({ windowMs: 15 * 60e3, max: 15, message: "Too many sign-in attempts. Try again later." });

registerRouter.post("/login", loginLimit, handle(async (req, res) => {
  const email    = str(req.body?.email,    200, "Email").toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !email.includes("@")) throw new HttpError(400, "Please enter a valid email.");
  if (!password) throw new HttpError(400, "Please enter your password.");

  const user = await one<{
    id: number; email: string; password_hash: string;
    token_version: number; wedding_id: number | null;
  }>("SELECT id, email, password_hash, token_version, wedding_id FROM users WHERE email = $1", [email]);

  // Always run password check to avoid timing attacks
  const { verifyPassword, DUMMY_HASH } = await import("../lib/auth.ts");
  const ok = verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, "Wrong email or password.");

  const { createToken } = await import("../lib/auth.ts");
  const token = createToken(user.id, user.token_version);

  // Determine redirect target
  let redirect: string;
  let subscriptionRequired = false;

  if (user.wedding_id === null) {
    // Super admin
    redirect = "/super";
  } else {
    const wedding = await one<{ slug: string; sub_status: string }>(
      "SELECT slug, sub_status FROM weddings WHERE id = $1",
      [user.wedding_id],
    );
    if (!wedding) throw new HttpError(500, "Account has no associated wedding.");
    redirect = `/${wedding.slug}/admin`;
    subscriptionRequired = wedding.sub_status !== "paid";
    if (subscriptionRequired) redirect = `/${wedding.slug}/admin`; // payment gate will show
  }

  res.json({ token, redirect, subscriptionRequired });
}));

function toSlug(groom: string, bride: string): string {
  const clean = (s: string) =>
    s.trim().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, "");
  const g = clean(groom);
  const b = clean(bride);
  if (!g || !b) throw new HttpError(400, "Both names are required to generate a link.");
  return `${g}-and-${b}`;
}

// ── Registration ─────────────────────────────────────────────────────────────

const registerLimit = rateLimit({ windowMs: 15 * 60e3, max: 10, message: "Too many registrations. Try again later." });

registerRouter.post("/register", registerLimit, handle(async (req, res) => {
  const groomName = str(req.body?.groomName, 80, "Groom name");
  const brideName = str(req.body?.brideName, 80, "Bride name");
  const email     = str(req.body?.email,     200, "Email").toLowerCase();
  const phone     = str(req.body?.phone,     40,  "Phone");
  const password  = typeof req.body?.password === "string" ? req.body.password : "";

  if (!groomName) throw new HttpError(400, "Please enter the groom's name.");
  if (!brideName) throw new HttpError(400, "Please enter the bride's name.");
  if (!email || !email.includes("@")) throw new HttpError(400, "Please enter a valid email address.");
  if (password.length < 8) throw new HttpError(400, "Password must be at least 8 characters.");

  const slug = toSlug(groomName, brideName);

  const existing = await one<{ id: number }>("SELECT id FROM weddings WHERE slug = $1", [slug]);
  if (existing) throw new HttpError(409, `The link "${slug}" is already taken. Please use different names.`);

  const emailUsed = await one<{ id: number }>("SELECT id FROM weddings WHERE owner_email = $1", [email]);
  if (emailUsed) throw new HttpError(409, "An account with this email already exists.");

  const wedding = await one<{ id: number; slug: string }>(
    `INSERT INTO weddings (slug, content, owner_name, owner_email, owner_phone, sub_status)
     VALUES ($1, $2::jsonb, $3, $4, $5, 'unpaid') RETURNING id, slug`,
    [slug, JSON.stringify(defaultContent), `${groomName} & ${brideName}`, email, phone],
  );

  await exec(
    "INSERT INTO users (email, password_hash, wedding_id) VALUES ($1, $2, $3)",
    [email, hashPassword(password), wedding!.id],
  );

  const user = await one<{ id: number; token_version: number }>(
    "SELECT id, token_version FROM users WHERE email = $1",
    [email],
  );
  const token = createToken(user!.id, user!.token_version);

  res.status(201).json({
    token,
    slug: wedding!.slug,
    link: `/${wedding!.slug}`,
    subscriptionRequired: true,
  });
}));

// ── Slug availability check ──────────────────────────────────────────────────

registerRouter.get("/register/check-slug", handle(async (req, res) => {
  const groom = typeof req.query.groom === "string" ? req.query.groom : "";
  const bride  = typeof req.query.bride  === "string" ? req.query.bride  : "";
  try {
    const slug = toSlug(groom, bride);
    const existing = await one<{ id: number }>("SELECT id FROM weddings WHERE slug = $1", [slug]);
    res.json({ slug, available: !existing });
  } catch {
    res.json({ slug: "", available: false });
  }
}));

// ── Activate subscription (bypass Chapa — mark as paid immediately) ──────────

registerRouter.post("/:slug/pay/init", handle(async (req, res) => {
  const { slug } = req.params;
  const wedding = await one<{ id: number; sub_status: string }>(
    "SELECT id, sub_status FROM weddings WHERE slug = $1",
    [slug],
  );
  if (!wedding) throw new HttpError(404, "Wedding not found.");

  // Already paid — just redirect
  if (wedding.sub_status === "paid") {
    res.json({ checkoutUrl: `/${slug}/admin`, txRef: "already-paid" });
    return;
  }

  const txRef = `inv-${slug}-${Date.now()}`;

  // Record transaction as successful immediately
  await exec(
    `INSERT INTO chapa_transactions (wedding_id, tx_ref, amount, currency, status)
     VALUES ($1, $2, $3, $4, 'success')`,
    [wedding.id, txRef, config.subscriptionAmount, config.subscriptionCurrency],
  );

  // Activate subscription
  await exec(
    "UPDATE weddings SET sub_status = 'paid', sub_paid_at = now() WHERE id = $1",
    [wedding.id],
  );

  res.json({ checkoutUrl: `/${slug}/admin`, txRef });
}));

// ── Payment status check ─────────────────────────────────────────────────────

registerRouter.get("/:slug/pay/status", handle(async (req, res) => {
  const { slug } = req.params;
  const wedding = await one<{ sub_status: string }>("SELECT sub_status FROM weddings WHERE slug = $1", [slug]);
  if (!wedding) throw new HttpError(404, "Not found.");
  res.json({ status: wedding.sub_status });
}));

// ── Chapa webhook (placeholder for future use) ───────────────────────────────

registerRouter.post("/pay/webhook", handle(async (req, res) => {
  // Will be implemented when Chapa integration is re-enabled
  res.status(200).json({ received: true });
}));
