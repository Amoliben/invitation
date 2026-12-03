/** First-run data: the super-admin user and the default wedding. Safe to run on every start. */
import { config } from "../config.ts";
import { defaultContent } from "../defaultContent.ts";
import { hashPassword } from "../lib/auth.ts";
import { exec, one } from "./index.ts";

export async function seed() {
  // ---- Super-admin user (wedding_id = NULL) ----
  const users = await one<{ n: number }>("SELECT COUNT(*)::int AS n FROM users WHERE wedding_id IS NULL");
  if (users?.n === 0) {
    if (config.isProd && (!process.env.ADMIN_PASSWORD || config.adminPassword.length < 8)) {
      throw new Error("Set ADMIN_PASSWORD (at least 8 characters) in server/.env before the first production start.");
    }
    await exec(
      "INSERT INTO users (email, password_hash, wedding_id) VALUES ($1, $2, NULL) ON CONFLICT (email) DO NOTHING",
      [config.adminEmail, hashPassword(config.adminPassword)],
    );
    console.log(`[db] created admin user ${config.adminEmail}`);
    if (config.adminPassword === "admin123") console.warn("[db] using the default admin password — change it in the admin panel.");
  }

  // ---- Default wedding (slug = 'default') ----
  const inserted = await exec(
    "INSERT INTO weddings (slug, content) VALUES ('default', $1::jsonb) ON CONFLICT (slug) DO NOTHING",
    [JSON.stringify(defaultContent)],
  );
  if (inserted) console.log("[db] seeded default wedding (slug: default)");

  // ---- Assign super-admin to 'default' wedding for backwards compat ----
  // (The auth middleware allows NULL wedding_id = super admin; this ensures
  //  users created before multi-tenancy still work if wedding_id was set)
}
