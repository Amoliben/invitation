/**
 * cPanel LiteSpeed Passenger entry point.
 *
 * lsnode loads this file with require() — ESM modules with top-level await
 * cannot be loaded this way. So we spawn the actual ESM server as a child
 * process instead, which lets it use all ESM/TLA features freely.
 *
 * The spawned process inherits env vars (including those from server/.env
 * loaded by the --env-file flag), stdio (so logs appear in stderr.log),
 * and is kept alive: Passenger restarts this wrapper on crash, which
 * restarts the child.
 */

const { spawnSync } = require("child_process");
const { existsSync } = require("fs");
const { resolve } = require("path");

// Find the Node binary that was used to run this wrapper.
const nodeBin = process.execPath;

// Path to the actual ESM server entry.
const serverEntry = resolve(__dirname, "server/src/index.ts");

// Load .env if it exists.
const envFile = resolve(__dirname, "server/.env");
const args = existsSync(envFile)
  ? [`--env-file=${envFile}`, serverEntry]
  : [serverEntry];

// spawnSync keeps Passenger happy — it blocks until the child exits,
// then Passenger sees the process end and respawns the wrapper.
const result = spawnSync(nodeBin, args, {
  stdio: "inherit",
  env: process.env,
  cwd: __dirname,
});

process.exit(result.status ?? 1);
