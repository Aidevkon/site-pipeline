#!/usr/bin/env bash
# Deploy dist-all/ to Cloudflare Workers with the stored API token.
# Usage: scripts/deploy.sh
# The token lives at /a0/usr/plugin_data/cloudflare/api_token.txt (set once,
# verified via `wrangler whoami`). Never commit that file.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TOKEN_FILE="${CLOUDFLARE_TOKEN_FILE:-/a0/usr/plugin_data/cloudflare/api_token.txt}"

if [ ! -f "$TOKEN_FILE" ]; then
  echo "deploy: token file not found: $TOKEN_FILE" >&2
  echo "deploy: set CLOUDFLARE_TOKEN_FILE to override" >&2
  exit 2
fi

if [ ! -d "$ROOT/dist-all" ]; then
  echo "deploy: no dist-all/ — run scripts/run.mjs first" >&2
  exit 1
fi

# Fail early if dist-all is stale versus its sources.
node "$ROOT/scripts/check-dist-fresh.mjs" "$ROOT/dist-all" >/dev/null 2>&1 || {
  echo "deploy: dist-all is stale — rebuild with scripts/run.mjs" >&2
  exit 1
}

cd "$ROOT"
CLOUDFLARE_API_TOKEN="$(tr -d '\n\r' < "$TOKEN_FILE")" \
  npx wrangler deploy "$@"

echo
echo "deploy: OK — https://site-pipeline.akntinidis.workers.dev"
