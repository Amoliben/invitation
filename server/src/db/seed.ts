/** First-run data: the super-admin user and the default wedding. Safe to run on every start. */
import { config } from "../config.ts";
import { defaultContent } from "../defaultContent.ts";
import { hashPassword } from "../lib/auth.ts";
import { exec, one } from "./index.ts";

export async function seed() {
  // ---- Default wedding (slug = 'default') ----
  const inserted = await exec(
    "INSERT INTO weddings (slug, content, sub_status) VALUES ('default', $1::jsonb, 'paid') ON CONFLICT (slug) DO NOTHING",
    [JSON.stringify(defaultContent)],
  );
  if (inserted) console.log("[db] seeded default wedding (slug: default)");

  // ---- Super-admin user (wedding_id MUST be NULL) ----
  // Ensure the configured admin email exists and has wedding_id = NULL (super admin).
  // This also fixes the case where migration 002 incorrectly assigned wedding_id to this user.
  if (config.isProd && (!process.env.ADMIN_PASSWORD || config.adminPassword.length < 8)) {
    const existing = await one<{ n: number }>("SELECT COUNT(*)::int AS n FROM users WHERE email = $1", [config.adminEmail]);
    if (existing?.n === 0) {
      throw new Error("Set ADMIN_PASSWORD (at least 8 characters) in server/.env before the first production start.");
    }
  }

  // Upsert the super admin — always with wedding_id = NULL
  const existing = await one<{ id: number; wedding_id: number | null }>(
    "SELECT id, wedding_id FROM users WHERE email = $1",
    [config.adminEmail],
  );

  if (!existing) {
    await exec(
      "INSERT INTO users (email, password_hash, wedding_id) VALUES ($1, $2, NULL)",
      [config.adminEmail, hashPassword(config.adminPassword)],
    );
    console.log(`[db] created super admin user ${config.adminEmail}`);
    if (config.adminPassword === "admin123") console.warn("[db] using the default admin password — change it in the admin panel.");
  } else if (existing.wedding_id !== null) {
    // Fix: migration 002 may have set wedding_id on the super admin — clear it
    await exec("UPDATE users SET wedding_id = NULL WHERE id = $1", [existing.id]);
    console.log(`[db] fixed super admin ${config.adminEmail} — cleared wedding_id`);
  }
}
