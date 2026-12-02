// cPanel Passenger entry point
// Manually load .env from server/.env then start the server
import { loadEnvFile } from "node:process";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "server/.env");

if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

await import("./server/src/index.ts");
