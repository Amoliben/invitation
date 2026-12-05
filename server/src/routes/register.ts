/**
 * Registration & Chapa payment flow.
 *
 *   POST /api/register              — create wedding + owner user
 *   GET  /api/register/check-slug   — check slug availability
 *   POST /api/:slug/pay/init        — initiate Chapa payment → returns checkout_url
 *   GET  /api/:slug/pay/status      — check subscription status
 *   POST /api/pay/webhook           — Chapa webhook (verify & activate)
 *   GET  /api/:slug/pay/callback    — Chapa return_url callback (verify & redirect)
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

// ── Slug helpers ─────────────────────────────────────────────────────────────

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
    "SELECT id, token_version FROM users WHERE email = $1", [email],
  );
  const token = createToken(user!.id, user!.token_version);

  res.status(201).json({ token, slug: wedding!.slug, link: `/${wedding!.slug}`, subscriptionRequired: true });
}));

// ── Slug availability ────────────────────────────────────────────────────────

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

// ── Unified login ─────────────────────────────────────────────────────────────

const loginLimit = rateLimit({ windowMs: 15 * 60e3, max: 15, message: "Too many sign-in attempts." });

registerRouter.post("/login", loginLimit, handle(async (req, res) => {
  const email    = str(req.body?.email,    200, "Email").toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !email.includes("@")) throw new HttpError(400, "Please enter a valid email.");
  if (!password) throw new HttpError(400, "Please enter your password.");

  const { verifyPassword, DUMMY_HASH, createToken: ct } = await import("../lib/auth.ts");
  const user = await one<{ id: number; email: string; password_hash: string; token_version: number; wedding_id: number | null }>(
    "SELECT id, email, password_hash, token_version, wedding_id FROM users WHERE email = $1", [email],
  );

  const ok = verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, "Wrong email or password.");

  const token = ct(user.id, user.token_version);
  let redirect: string;
  let subscriptionRequired = false;

  if (user.wedding_id === null) {
    redirect = "/super";
  } else {
    const wedding = await one<{ slug: string; sub_status: string }>(
      "SELECT slug, sub_status FROM weddings WHERE id = $1", [user.wedding_id],
    );
    if (!wedding) throw new HttpError(500, "Account has no associated wedding.");
    redirect = `/${wedding.slug}/admin`;
    subscriptionRequired = wedding.sub_status !== "paid";
  }

  res.json({ token, redirect, subscriptionRequired });
}));

// ── Helpers ───────────────────────────────────────────────────────────────────

function normalisePhone(raw: string): string {
  // Chapa requires 09xxxxxxxx format (10 digits)
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("251") && digits.length === 12) return "0" + digits.slice(3);
  if (digits.startsWith("9") && digits.length === 9) return "0" + digits;
  return digits.slice(0, 10);
}

async function chapaInitialize(wedding: { id: number; slug: string; owner_email: string; owner_name: string; owner_phone: string }, baseUrl: string) {
  const txRef = `inv-${wedding.slug}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const callbackUrl = `${baseUrl}/api/pay/webhook`;
  const returnUrl   = `${baseUrl}/api/${wedding.slug}/pay/callback`;

  const [firstName, ...lastParts] = wedding.owner_name.split(" ");
  const phone = normalisePhone(wedding.owner_phone);

  const body = {
    amount: String(config.subscriptionAmount),
    currency: config.subscriptionCurrency,
    email: wedding.owner_email,
    first_name: firstName || wedding.owner_name,
    last_name: lastParts.join(" ") || "—",
    phone_number: phone || "0900000000",
    tx_ref: txRef,
    callback_url: callbackUrl,
    return_url: returnUrl,
    customization: {
      title: "Wedding Invite",
      description: "Lifetime access to wedding site",
    },
    meta: { slug: wedding.slug },
  };

  const chapaRes = await fetch(`${config.chapaBaseUrl}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.chapaSecretKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });

  const data = await chapaRes.json() as { status: string; data?: { checkout_url: string }; message?: unknown };
  if (data.status !== "success" || !data.data?.checkout_url) {
    const msg = typeof data.message === "string"
      ? data.message
      : JSON.stringify(data.message ?? data);
    console.error("[chapa] initialize failed:", JSON.stringify(data));
    throw new HttpError(502, `Chapa error: ${msg}`);
  }

  // Record pending transaction
  await exec(
    `INSERT INTO chapa_transactions (wedding_id, tx_ref, amount, currency)
     VALUES ($1, $2, $3, $4) ON CONFLICT (tx_ref) DO NOTHING`,
    [wedding.id, txRef, config.subscriptionAmount, config.subscriptionCurrency],
  );

  return { checkoutUrl: data.data.checkout_url, txRef };
}

async function chapaVerify(txRef: string): Promise<{ success: boolean; data: unknown }> {
  const r = await fetch(`${config.chapaBaseUrl}/transaction/verify/${txRef}`, {
    headers: { Authorization: `Bearer ${config.chapaSecretKey}` },
    signal: AbortSignal.timeout(10000),
  });
  const data = await r.json() as { status: string; data?: { status: string } };
  const success = data.status === "success" && data.data?.status === "success";
  return { success, data };
}

async function activateWedding(txRef: string, chapaData: unknown) {
  await exec(
    "UPDATE chapa_transactions SET status = 'success', chapa_data = $1::jsonb, updated_at = now() WHERE tx_ref = $2",
    [JSON.stringify(chapaData), txRef],
  );
  await exec(
    `UPDATE weddings SET sub_status = 'paid', sub_paid_at = now()
     WHERE id = (SELECT wedding_id FROM chapa_transactions WHERE tx_ref = $1)`,
    [txRef],
  );
}

// ── Initiate payment ──────────────────────────────────────────────────────────

registerRouter.post("/:slug/pay/init", handle(async (req, res) => {
  const { slug } = req.params;
  const wedding = await one<{ id: number; owner_email: string; owner_name: string; owner_phone: string; sub_status: string }>(
    "SELECT id, owner_email, owner_name, owner_phone, sub_status FROM weddings WHERE slug = $1", [slug],
  );
  if (!wedding) throw new HttpError(404, "Wedding not found.");

  if (wedding.sub_status === "paid") {
    res.json({ checkoutUrl: `/${slug}/admin`, txRef: "already-paid" });
    return;
  }

  const baseUrl = config.publicUrl || `${req.protocol}://${req.get("host")}`;

  // Dev mode: no real Chapa key — bypass and activate immediately
  if (!config.chapaSecretKey || config.chapaSecretKey.includes("your-chapa") || config.chapaSecretKey === "") {
    const txRef = `dev-${slug}-${Date.now()}`;
    await exec(
      `INSERT INTO chapa_transactions (wedding_id, tx_ref, amount, currency, status)
       VALUES ($1, $2, $3, $4, 'success') ON CONFLICT (tx_ref) DO NOTHING`,
      [wedding.id, txRef, config.subscriptionAmount, config.subscriptionCurrency],
    );
    await exec("UPDATE weddings SET sub_status = 'paid', sub_paid_at = now() WHERE id = $1", [wedding.id]);
    res.json({ checkoutUrl: `/${slug}/admin`, txRef });
    return;
  }

  try {
    const result = await chapaInitialize({ ...wedding, slug }, baseUrl);
    res.json(result);
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(502, "Could not connect to Chapa. Please try again.");
  }
}));

// ── Payment status ────────────────────────────────────────────────────────────

registerRouter.get("/:slug/pay/status", handle(async (req, res) => {
  const { slug } = req.params;
  const wedding = await one<{ sub_status: string }>("SELECT sub_status FROM weddings WHERE slug = $1", [slug]);
  if (!wedding) throw new HttpError(404, "Not found.");
  res.json({ status: wedding.sub_status });
}));

// ── Chapa return_url callback (GET after payment) ────────────────────────────
// Chapa sends GET /:slug/pay/callback?trx_ref=...&status=...
// We verify then redirect to the admin panel.

registerRouter.get("/:slug/pay/callback", handle(async (req, res) => {
  const { slug } = req.params;
  let trxRef = typeof req.query.trx_ref === "string" ? req.query.trx_ref : "";
  const status  = typeof req.query.status  === "string" ? req.query.status  : "";

  console.log(`[chapa] callback for ${slug}: trx_ref=${trxRef} status=${status}`);

  // Chapa sometimes redirects to return_url with no query params.
  // Fall back to the most recent transaction for this wedding.
  if (!trxRef) {
    const row = await one<{ tx_ref: string; status: string }>(
      `SELECT t.tx_ref, t.status FROM chapa_transactions t
       JOIN weddings w ON w.id = t.wedding_id
       WHERE w.slug = $1 ORDER BY t.created_at DESC LIMIT 1`,
      [slug],
    );
    if (row) {
      trxRef = row.tx_ref;
      console.log(`[chapa] no trx_ref in callback — using latest tx ${trxRef} (${row.status})`);
    }
  }

  if (trxRef) {
    // If the transaction is already recorded as success, just make sure the wedding is paid
    const existing = await one<{ status: string }>(
      "SELECT status FROM chapa_transactions WHERE tx_ref = $1", [trxRef],
    );
    if (existing?.status === "success") {
      await exec(
        `UPDATE weddings SET sub_status = 'paid', sub_paid_at = now()
         WHERE id = (SELECT wedding_id FROM chapa_transactions WHERE tx_ref = $1)`,
        [trxRef],
      );
      console.log(`[chapa] transaction already success — wedding marked paid`);
    } else {
      try {
        const { success, data } = await chapaVerify(trxRef);
        console.log(`[chapa] verify result: success=${success}`, JSON.stringify(data).slice(0, 300));
        if (success) {
          await activateWedding(trxRef, data);
          console.log(`[chapa] activated wedding for slug=${slug}`);
        } else {
          // Chapa verify can lag a moment after the redirect — retry once after 3s
          await new Promise(r => setTimeout(r, 3000));
          const retry = await chapaVerify(trxRef);
          if (retry.success) {
            await activateWedding(trxRef, retry.data);
            console.log(`[chapa] activated wedding on retry for slug=${slug}`);
          } else {
            console.log(`[chapa] verify still not success for ${trxRef}`);
          }
        }
      } catch (err) {
        console.error("[chapa] callback verify error:", err);
      }
    }
  }

  const wedding = await one<{ sub_status: string }>(
    "SELECT sub_status FROM weddings WHERE slug = $1", [slug],
  );
  console.log(`[chapa] wedding sub_status after callback: ${wedding?.sub_status}`);

  res.redirect(`/${slug}/admin`);
}));

// ── Chapa webhook (POST) ──────────────────────────────────────────────────────

registerRouter.post("/pay/webhook", handle(async (req, res) => {
  // Signature verification only if a dedicated webhook secret is configured.
  // (Chapa signs the payload with the secret you set in the dashboard.
  //  Without one, security comes from re-verifying via the API below.)
  const webhookSecret = process.env.CHAPA_WEBHOOK_SECRET;
  if (webhookSecret) {
    const sig = (req.headers["x-chapa-signature"] ?? req.headers["chapa-signature"]) as string | undefined;
    if (sig) {
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(JSON.stringify(req.body))
        .digest("hex");
      if (sig !== expected) {
        res.status(400).json({ error: "Invalid signature" });
        return;
      }
    }
  }

  const txRef  = req.body?.tx_ref  as string | undefined;
  const event  = req.body?.event   as string | undefined;
  const status = req.body?.status  as string | undefined;

  if (!txRef) { res.status(200).json({ received: true }); return; }

  if (event === "charge.success" || status === "success") {
    try {
      const { success, data } = await chapaVerify(txRef);
      if (success) await activateWedding(txRef, data);
    } catch { /* log but don't fail — return 200 so Chapa doesn't retry */ }
  } else {
    // Mark transaction as failed
    await exec(
      "UPDATE chapa_transactions SET status = 'failed', updated_at = now() WHERE tx_ref = $1",
      [txRef],
    ).catch(() => {});
  }

  res.status(200).json({ received: true });
}));







