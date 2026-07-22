#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'TXT'
Usage: apply-overlay.sh REPOSITORY_PATH [--mode preview|full] [--dry-run]

preview: copies only the additive /design-preview implementation and /kalpivo-v2 assets.
full: copies the entire branding + UI overlay. Review diffs before committing.
TXT
}

[[ $# -ge 1 ]] || { usage; exit 2; }
REPO=$(cd "$1" && pwd)
shift
MODE=preview
DRY_RUN=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode) MODE=${2:-}; shift 2 ;;
    --dry-run) DRY_RUN=1; shift ;;
    *) echo "Unknown option: $1"; usage; exit 2 ;;
  esac
done
[[ "$MODE" == preview || "$MODE" == full ]] || { echo "Invalid mode: $MODE"; exit 2; }

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
KIT_ROOT=$(cd "$SCRIPT_DIR/../.." && pwd)
OVERLAY="$KIT_ROOT/code/overlay"
STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP="$REPO/.kalpivo-overlay-backups/$STAMP"
if [[ $DRY_RUN -eq 0 ]]; then mkdir -p "$BACKUP"; : > "$BACKUP/.added-paths"; fi

preview_paths=(
  "applications/web/src/app/design-preview"
  "applications/web/src/components/kalpivo-v2"
  "applications/web/src/data/kalpivo-v2-preview-data.ts"
  "applications/web/public/kalpivo-v2"
  "applications/web/scripts/verify-kalpivo-v2-assets.mjs"
)

copy_path() {
  local relative=$1
  local source="$OVERLAY/$relative"
  local destination="$REPO/$relative"
  [[ -e "$source" ]] || { echo "Missing overlay path: $relative" >&2; exit 1; }
  if [[ $DRY_RUN -eq 1 ]]; then
    echo "WOULD COPY $relative"
    return
  fi
  if [[ -e "$destination" ]]; then
    mkdir -p "$BACKUP/$(dirname "$relative")"
    cp -a "$destination" "$BACKUP/$relative"
  else
    echo "$relative" >> "$BACKUP/.added-paths"
  fi
  mkdir -p "$(dirname "$destination")"
  rm -rf "$destination"
  cp -a "$source" "$destination"
  echo "COPIED $relative"
}

if [[ "$MODE" == preview ]]; then
  for path in "${preview_paths[@]}"; do copy_path "$path"; done
else
  if [[ $DRY_RUN -eq 1 ]]; then
    (cd "$OVERLAY" && find . -type f | sort | sed 's#^./#WOULD COPY #')
  else
    while IFS= read -r -d '' file; do
      relative=${file#"$OVERLAY/"}
      destination="$REPO/$relative"
      if [[ -e "$destination" ]]; then
        mkdir -p "$BACKUP/$(dirname "$relative")"
        cp -a "$destination" "$BACKUP/$relative"
      else
        echo "$relative" >> "$BACKUP/.added-paths"
      fi
      mkdir -p "$(dirname "$destination")"
      cp -a "$file" "$destination"
    done < <(find "$OVERLAY" -type f -print0)
    echo "Full overlay applied. Backup: $BACKUP"
  fi
fi

if [[ $DRY_RUN -eq 0 ]]; then
  echo "$MODE" > "$BACKUP/.mode"
  echo "Run next: node applications/web/scripts/verify-kalpivo-v2-assets.mjs"
fi
