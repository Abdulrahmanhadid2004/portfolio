#!/usr/bin/env bash
# Publishes the Laravel API (backend/) to Wasmer Edge, then migrates + seeds the database
# on the server (through the token-protected POST /api/deploy).
#
#   scripts/deploy-wasmer.sh <wasmer-user>/<app-name>      e.g. abd_hadid/abd-portfolio-api
#
# Needs the Wasmer CLI, logged in (`wasmer login`). Deploys the latest commit (commit first!).
# Secrets live on Wasmer (DB_URL, ADMIN_EMAIL, ADMIN_PASSWORD):
#   wasmer app secrets create --app <user>/<app> DB_URL "<neon url>"
# Set ADMIN_SYNC=1 to re-apply ADMIN_EMAIL / ADMIN_PASSWORD after changing them.
set -euo pipefail

APP="${1:?usage: scripts/deploy-wasmer.sh <wasmer-user>/<app-name>}"
OWNER="${APP%%/*}"; NAME="${APP#*/}"
ROOT="$(git rev-parse --show-toplevel)"
TOOLS="${TOOLS:-$HOME/protfolio/.tools}"
PHP="${PHP:-$TOOLS/php.cmd}"
COMPOSER="${COMPOSER:-$TOOLS/composer.cmd}"
WASMER="${WASMER:-wasmer}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "→ Packing backend/ from $(git -C "$ROOT" rev-parse --short HEAD)"
git -C "$ROOT" archive HEAD backend | tar -x -C "$WORK" --strip-components=1
cd "$WORK"
rm -rf api docker Dockerfile vercel.json .vercelignore tests package.json vite.config.js

echo "→ Installing Composer packages for PHP 8.3 (Wasmer's PHP)"
"$COMPOSER" config platform.php 8.3.4 2>/dev/null
"$COMPOSER" update --no-dev --no-scripts --no-interaction --prefer-dist --optimize-autoloader --quiet 2>/dev/null \
  || { echo "! Composer could not install the packages." >&2; exit 1; }

cat > app.yaml <<YAML
kind: wasmer.io/App.v0
owner: $OWNER
name: $NAME
package: .
scaling:
  mode: single_concurrency
YAML

echo "→ Deploying to Wasmer Edge as $APP"
"$WASMER" deploy --non-interactive

echo "→ Updating the database (migrate + seed) on the server"
DB_URL="$("$WASMER" app secrets reveal --app "$APP" DB_URL 2>/dev/null || true)"
if [ -z "$DB_URL" ]; then
  echo "! No DB_URL secret yet. Add it, then run this script again." >&2
  exit 1
fi
# Same derivation as bootstrap/serverless.php (APP_KEY) and DeployHookController (token).
TOKEN_PHP="$WORK/token.php"
printf '%s' '<?php $k="base64:".base64_encode(hash_hmac("sha256","laravel-app-key",getenv("DB_URL"),true)); echo hash_hmac("sha256","deploy-hook",$k);' > "$TOKEN_PHP"
TOKEN="$(DB_URL="$DB_URL" "$PHP" "$TOKEN_PHP")"
SYNC=""; [ "${ADMIN_SYNC:-}" = "1" ] && SYNC="?sync_admin=1"
OUT="$(curl -fsS -m 600 -X POST -H "Authorization: Bearer $TOKEN" "https://$NAME.wasmer.app/api/deploy$SYNC")" \
  || { echo "! The new version is live, but the database update failed." >&2; exit 1; }
# GitHub's run logs are public, so never print the admin email or password.
printf '%s\n' "$OUT" | grep -v -i -e password -e '@' || true
echo "✓ Done: https://$NAME.wasmer.app"
