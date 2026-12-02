#!/usr/bin/env bash
# Build an already-scaffolded venue and expose it on a temporary public URL.
# Usage: scripts/preview.sh <slug>
set -euo pipefail

SLUG="${1:?usage: preview.sh <slug>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITE="$ROOT/out/$SLUG"

[ -d "$SITE" ] || { echo "no site at $SITE — run scaffold.mjs first" >&2; exit 1; }
cd "$SITE"

[ -d node_modules ] || npm install --silent
npm run build >/dev/null
npm run audit

pkill -f "serve-$SLUG" 2>/dev/null || true
pkill -f "cloudflared tunnel --url http://127.0.0.1:8790" 2>/dev/null || true

# static server on a fixed port so the tunnel URL stays predictable during the run
nohup npx --yes serve@14 dist -l 8790 -n > "/tmp/serve-$SLUG.log" 2>&1 &
echo $! > "/tmp/serve-$SLUG.pid"
sleep 3

nohup cloudflared tunnel --url http://127.0.0.1:8790 --no-autoupdate > "/tmp/cf-$SLUG.log" 2>&1 &
echo $! > "/tmp/cf-$SLUG.pid"

for _ in $(seq 1 20); do
  URL="$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "/tmp/cf-$SLUG.log" | head -1 || true)"
  [ -n "$URL" ] && break
  sleep 1
done

if [ -z "${URL:-}" ]; then
  echo "tunnel did not start; local preview: http://127.0.0.1:8790" >&2
  exit 1
fi

echo "$URL" | tee "$ROOT/out/$SLUG/.preview-url"
