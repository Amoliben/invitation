/**
 * Public registration & Chapa payment flow.
 *
 *   POST /api/register              — create wedding + owner user
 *   POST /api/:slug/pay/init        — initiate Chapa payment
 *   GET  /api/:slug/pay/status      — check payment status
 *   POST /api/pay/webhook           — Chapa webhook (verify & activate)
 */
import crypto from "node:crypto";
import { Router } from "express";
import { config } from "../config.ts";
import { exec, one } from "../db/index.ts";
import { hashPassword, createToken } from "../lib/auth.ts";
import { handle, HttpError, str } from "../lib/http.ts";
import { defaultContent } from "../defaultContent.ts";
import { rateLimit } from "../middleware/rateLimit.ts";

export const registerRouter = Router();

// ---- Slug helpers ----

function toSlug(groom: string, bride: string): string {
  const clean = (s: string) =>
    s.trim().toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[^a-z0-9]/g, "");
  const g = clean(groom);
  const b = clean(bride);
  if (!g || !b) throw new HttpError(400, "Both names are required to generate a link.");
  return `${g}-and-${b}`;
}

// ---- Registration ----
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

  // Check slug availability
  const existing = await one<{ id: number }>("SELECT id FROM weddings WHERE slug = $1", [slug]);
  if (existing) throw new HttpError(409, `The link "${slug}" is already taken. Please use different names.`);

  // Check email uniqueness
  const emailUsed = await one<{ id: number }>("SELECT id FROM weddings WHERE owner_email = $1", [email]);
  if (emailUsed) throw new HttpError(409, "An account with this email already exists.");

  // Create wedding + content
  const wedding = await one<{ id: number; slug: string }>(
    `INSERT INTO weddings (slug, content, owner_name, owner_email, owner_phone, sub_status)
     VALUES ($1, $2::jsonb, $3, $4, $5, 'unpaid') RETURNING id, slug`,
    [slug, JSON.stringify(defaultContent), `${groomName} & ${brideName}`, email, phone],
  );

  // Create owner user linked to this wedding
  await exec(
    "INSERT INTO users (email, password_hash, wedding_id) VALUES ($1, $2, $3)",
    [email, hashPassword(password), wedding!.id],
  );

  // Auto-login: return a token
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

// ---- Slug availability check ----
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

// ---- Initiate Chapa payment ----
registerRouter.post("/:slug/pay/init", handle(async (req, res) => {
  const { slug } = req.params;
  const wedding = await one<{ id: number; owner_email: string; owner_name: string; owner_phone: string; sub_status: string }>(
    "SELECT id, owner_email, owner_name, owner_phone, sub_status FROM weddings WHERE slug = $1",
    [slug],
  );
  if (!wedding) throw new HttpError(404, "Wedding not found.");
  if (wedding.sub_status === "paid") throw new HttpError(409, "Subscription is already active.");

  const txRef = `inv-${slug}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const callbackUrl = `${config.publicUrl || `${req.protocol}://${req.get("host")}`}/api/pay/webhook`;
  const returnUrl   = `${config.publicUrl || `${req.protocol}://${req.get("host")}`}/${slug}/admin`;
  await exec(
    "INSERT INTO chapa_transactions (wedding_id, tx_ref, amount, currency) VALUES ($1, $2, $3, $4)",
    [wedding.id, txRef, config.subscriptionAmount, config.subscriptionCurrency],
  );

  // In dev/test mode without a real key, return a mock URL
  if (!config.chapaSecretKey || config.chapaSecretKey.startsWith("your-chapa")) {
    // Simulate successful payment for local testing
    await exec(
      "UPDATE chapa_transactions SET status = 'success', updated_at = now() WHERE tx_ref = $1",
      [txRef],
    );
    await exec(
      `UPDATE weddings SET sub_status = 'paid', sub_paid_at = now() WHERE id = $1`,
      [wedding.id],
    );
    res.json({ checkoutUrl: `/${slug}/admin?payment=success&mock=1`, txRef });
    return;
  }

  // Call Chapa initialize API
  let chapaRes: Response;
  try {
    chapaRes = await fetch(`${config.chapaBaseUrl}/transaction/initialize`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.chapaSecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: config.subscriptionAmount,
        currency: config.subscriptionCurrency,
        email: wedding.owner_email,
        first_name: wedding.owner_name.split(" ")[0] || wedding.owner_name,
        last_name: wedding.owner_name.split(" ").slice(1).join(" ") || "—",
        phone_number: wedding.owner_phone,
        tx_ref: txRef,
        callback_url: callbackUrl,
        return_url: returnUrl,
        customization: {
          title: "Wedding Invitation — Lifetime Access",
          description: `One-time payment for ${wedding.owner_name}'s wedding invitation site`,
        },
      }),
    });
  } catch {
    throw new HttpError(502, "Could not connect to Chapa. Please try again shortly.");
  }

  const data = await chapaRes.json() as { status: string; data?: { checkout_url: string }; message?: string };
  if (data.status !== "success" || !data.data?.checkout_url) {
    throw new HttpError(502, `Chapa error: ${data.message ?? "Could not initiate payment."}`);
  }

  res.json({ checkoutUrl: data.data.checkout_url, txRef });
}));

// ---- Payment status check ----
registerRouter.get("/:slug/pay/status", handle(async (req, res) => {
  const { slug } = req.params;
  const wedding = await one<{ sub_status: string }>("SELECT sub_status FROM weddings WHERE slug = $1", [slug]);
  if (!wedding) throw new HttpError(404, "Not found.");
  res.json({ status: wedding.sub_status });
}));

// ---- Chapa webhook ----
registerRouter.post("/pay/webhook", handle(async (req, res) => {
  const txRef = req.body?.tx_ref as string;
  if (!txRef) { res.status(400).end(); return; }

  // Verify with Chapa
  const verifyRes = await fetch(`${config.chapaBaseUrl}/transaction/verify/${txRef}`, {
    headers: { Authorization: `Bearer ${config.chapaSecretKey}` },
  });
  const data = await verifyRes.json() as { status: string; data?: { status: string } };

  const chapaStatus = data.data?.status ?? "";
  const dbStatus = chapaStatus === "success" ? "success" : "failed";

  await exec(
    "UPDATE chapa_transactions SET status = $1, chapa_data = $2::jsonb, updated_at = now() WHERE tx_ref = $3",
    [dbStatus, JSON.stringify(data), txRef],
  );

  if (dbStatus === "success") {
    await exec(
      `UPDATE weddings SET sub_status = 'paid', sub_paid_at = now()
       WHERE id = (SELECT wedding_id FROM chapa_transactions WHERE tx_ref = $1)`,
      [txRef],
    );
  }

  res.status(200).json({ received: true });
}));
