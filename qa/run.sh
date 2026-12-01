#!/usr/bin/env bash
# Runs the full QA suite against a disposable production server + PostgreSQL database.
# Your real database and uploads are never touched.
#
#   bash qa/run.sh            (from the project root, or `npm test` inside qa/)
#
# Needs: PostgreSQL running and `createdb` access for the current user, Chromium for Playwright.
# Override with QA_DB, QA_PORT, QA_DATABASE_URL (e.g. for password login).
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(cd .. && pwd)"
DB="${QA_DB:-event_ceremony_qa}"
PORT="${QA_PORT:-4900}"
DBURL="${QA_DATABASE_URL:-postgresql://$(whoami)@/$DB?host=/var/run/postgresql}"
UPLOADS="$(mktemp -d)"
LOG="$(mktemp)"
SERVER_PID=""

start_server() {
  if curl -s -o /dev/null --max-time 2 "http://localhost:$PORT/"; then
    echo "Port $PORT is already in use — stop that process or set QA_PORT."; exit 1
  fi
  # `exec` makes the tracked PID the node process itself, so stop_server really stops it.
  (cd "$ROOT/server" && DATABASE_URL="$DBURL" UPLOAD_DIR="$UPLOADS" PORT="$PORT" NODE_ENV=production \
    JWT_SECRET="qa-$(date +%s)-secret" ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=admin123 \
    exec node src/index.ts >>"$LOG" 2>&1) &
  SERVER_PID=$!
  for _ in $(seq 1 30); do curl -sf -o /dev/null "http://localhost:$PORT/api/site" && return 0; sleep 1; done
  echo "Server did not start:"; cat "$LOG"; exit 1
}
stop_server() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
    for _ in $(seq 1 20); do curl -s -o /dev/null --max-time 1 "http://localhost:$PORT/" || break; sleep 0.5; done
  fi
  SERVER_PID=""
}
cleanup() { stop_server; dropdb --if-exists "$DB" >/dev/null 2>&1 || true; rm -rf "$UPLOADS" "$LOG"; }
trap cleanup EXIT

[ -d node_modules ] || npm install --silent
node fixtures.mjs
echo "Building the client…"; (cd "$ROOT/client" && npm run build >/dev/null)
dropdb --if-exists "$DB" >/dev/null 2>&1 || true
createdb "$DB"

export QA_URL="http://localhost:$PORT" QA_UPLOAD_DIR="$UPLOADS"
status=0
start_server; node e2e.mjs || status=1; stop_server
start_server; node security.mjs || status=1; stop_server
start_server; node mobile.mjs || status=1; stop_server
start_server; node content.mjs || status=1; stop_server
exit $status
