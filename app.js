// cPanel LiteSpeed Passenger entry point.
// IMPORTANT: no top-level await here — LiteSpeed's lsnode.js loads this file
// with require(), which cannot handle ESM top-level await.
import { loadEnvFile } from "node:process";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "server/.env");
if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

// Load the ESM TypeScript server via dynamic import (fire-and-forget, no TLA).
import("./server/src/index.ts").catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
