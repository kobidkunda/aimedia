#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
find "$ROOT/design/reference-ui" -type f -name '*.png' | grep -q .
[[ $(find "$ROOT/design/reference-ui" -type f -name '*.png' | wc -l) -eq 30 ]]
[[ -f "$ROOT/code/overlay/applications/web/src/data/kalpivo-v2-preview-data.ts" ]]
[[ -f "$ROOT/assets/production/applications/web/public/kalpivo-v2/media/radiant-glow-serum-landscape.webp" ]]
find "$ROOT" -type f -size 0 -print -quit | grep -q . && { echo "Zero-byte file found"; exit 1; } || true
echo "Bundle structure verified."
