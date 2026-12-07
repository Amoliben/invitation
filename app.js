// cPanel entry point — run with: nohup node app.js
// Loads .env from server/.env then starts the ESM server.
import { loadEnvFile } from "node:process";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "server/.env");
if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

import("./server/src/index.ts").catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
