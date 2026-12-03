import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const isProd = process.env.NODE_ENV === "production";

export const config = {
  isProd,
  port: Number(process.env.PORT ?? 4000),
  publicUrl: process.env.PUBLIC_URL ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "postgres://localhost:5432/event_ceremony",
  uploadDir: path.resolve(root, process.env.UPLOAD_DIR ?? "uploads"),
  clientDist: path.resolve(root, "../client/dist"),
  jwtSecret: process.env.JWT_SECRET ?? "dev-only-secret-change-me",
  tokenTtlHours: 24 * 7,
  adminEmail: (process.env.ADMIN_EMAIL ?? "admin@example.com").toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD ?? "admin123",
  maxUploadBytes: Number(process.env.MAX_UPLOAD_MB ?? 500) * 1024 * 1024,
  guestMaxUploadBytes: Number(process.env.GUEST_MAX_UPLOAD_MB ?? 100) * 1024 * 1024,
  // Chapa payment
  chapaSecretKey: process.env.CHAPA_SECRET_KEY ?? "",
  chapaBaseUrl: "https://api.chapa.co/v1",
  subscriptionAmount: 10000,
  subscriptionCurrency: "ETB",
};

if (isProd && config.jwtSecret === "dev-only-secret-change-me") {
  throw new Error("Set JWT_SECRET in server/.env before running in production.");
}
