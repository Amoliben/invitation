/** First-run data: the admin user and default site content. Safe to run on every start. */
import { config } from "../config.ts";
import { defaultContent } from "../defaultContent.ts";
import { hashPassword } from "../lib/auth.ts";
import { exec, one } from "./index.ts";

export async function seed() {
  const users = await one<{ n: number }>("SELECT COUNT(*)::int AS n FROM users");
  if (users?.n === 0) {
    if (config.isProd && (!process.env.ADMIN_PASSWORD || config.adminPassword.length < 8)) {
      throw new Error("Set ADMIN_PASSWORD (at least 8 characters) in server/.env before the first production start.");
    }
    await exec("INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING", [
      config.adminEmail,
      hashPassword(config.adminPassword),
    ]);
    console.log(`[db] created admin user ${config.adminEmail}`);
    if (config.adminPassword === "admin123") console.warn("[db] using the default admin password — change it in the admin panel.");
  }

  const inserted = await exec("INSERT INTO settings (key, value) VALUES ('site', $1::jsonb) ON CONFLICT (key) DO NOTHING", [
    JSON.stringify(defaultContent),
  ]);
  if (inserted) console.log("[db] seeded default site content");
}
