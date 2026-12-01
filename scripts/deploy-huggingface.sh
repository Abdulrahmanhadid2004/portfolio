#!/usr/bin/env bash
# Publishes the Laravel API (backend/) to a Hugging Face Docker Space.
#
#   scripts/deploy-huggingface.sh <hf-user>/<space-name> ["Space title"]
#
# The Space is rebuilt from the latest commit of this repo (commit first!).
# Images are sent with Git LFS, which Hugging Face requires for binary files.
# The first push asks for your Hugging Face username and an access token with "write" permission.
set -euo pipefail

SPACE="${1:?usage: scripts/deploy-huggingface.sh <hf-user>/<space-name> [title]}"
TITLE="${2:-Portfolio API}"
ROOT="$(git rev-parse --show-toplevel)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "→ Packing backend/ from $(git -C "$ROOT" rev-parse --short HEAD)"
git -C "$ROOT" archive HEAD backend | tar -x -C "$WORK" --strip-components=1

# Hugging Face reads the Space settings from the README front matter.
cat > "$WORK/README.md" <<EOF
---
title: $TITLE
emoji: 🏛️
colorFrom: gray
colorTo: green
sdk: docker
app_port: 8080
pinned: false
---

Laravel API for the portfolio site. Deployed automatically from GitHub with \`scripts/deploy-huggingface.sh\`.
Settings live in the Space's **Variables and secrets** (\`DB_URL\`, \`ADMIN_EMAIL\`, \`ADMIN_PASSWORD\`).
EOF

cd "$WORK"
git init -q -b main
git lfs install --local >/dev/null
git lfs track "*.jpg" "*.jpeg" "*.png" "*.gif" "*.webp" "*.avif" "*.ico" "*.pdf" >/dev/null
git add .gitattributes
git add -A
git -c user.name="deploy" -c user.email="deploy@localhost" commit -q -m "Deploy $(git -C "$ROOT" rev-parse --short HEAD)"

echo "→ Pushing to https://huggingface.co/spaces/$SPACE"
git push --force "https://huggingface.co/spaces/$SPACE" main
echo "✓ Done. The Space rebuilds now: https://huggingface.co/spaces/$SPACE"
