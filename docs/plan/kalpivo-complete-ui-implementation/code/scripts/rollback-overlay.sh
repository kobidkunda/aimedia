#!/usr/bin/env bash
set -euo pipefail
[[ $# -eq 2 ]] || { echo "Usage: rollback-overlay.sh REPOSITORY_PATH BACKUP_PATH"; exit 2; }
REPO=$(cd "$1" && pwd)
BACKUP=$(cd "$2" && pwd)
[[ -d "$BACKUP" ]] || { echo "Backup not found: $BACKUP"; exit 1; }
if [[ -f "$BACKUP/.added-paths" ]]; then
  while IFS= read -r relative; do
    [[ -n "$relative" ]] || continue
    rm -rf "$REPO/$relative"
  done < "$BACKUP/.added-paths"
fi
while IFS= read -r -d '' file; do
  relative=${file#"$BACKUP/"}
  [[ "$relative" == .mode || "$relative" == .added-paths ]] && continue
  destination="$REPO/$relative"
  mkdir -p "$(dirname "$destination")"
  rm -rf "$destination"
  cp -a "$file" "$destination"
done < <(find "$BACKUP" -type f -print0)
echo "Restored files from $BACKUP"
