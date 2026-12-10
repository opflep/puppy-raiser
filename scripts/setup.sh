#!/usr/bin/env bash
set -euo pipefail

SRC="${1:-../puppy-raiser-companion.html}"
DEST="public/index.html"

if [ ! -f "$SRC" ]; then
  echo "Usage: ./scripts/setup.sh /path/to/puppy-raiser-companion.html"
  echo "Error: Could not find '$SRC'. Download puppy-raiser-companion.html from Drive first."
  exit 1
fi

mkdir -p public
cp "$SRC" "$DEST"
echo "Copied $SRC -> $DEST"
echo "Start local preview with: python3 -m http.server 8080 --directory public"
