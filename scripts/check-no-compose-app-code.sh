#!/usr/bin/env sh
set -eu
if grep -R "node_modules\|next dev\|tsx src" compose.yaml infrastructure/compose.yaml >/dev/null 2>&1; then
  echo "infrastructure compose files must stay infrastructure-only" >&2
  exit 1
fi
