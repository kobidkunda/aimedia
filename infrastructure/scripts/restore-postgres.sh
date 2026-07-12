#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_env

FILE="${1:-}"
if [[ -z "${FILE}" || ! -f "${FILE}" ]]; then
  echo "Usage: $0 /path/to/backup.dump" >&2
  exit 1
fi

load_env

read -r -p "Restore ${FILE} into ${POSTGRES_DB}? This overwrites schema data. Type RESTORE: " answer
[[ "${answer}" == "RESTORE" ]] || { echo "Cancelled."; exit 1; }

cat "${FILE}" | compose exec -T \
  -e PGPASSWORD="${POSTGRES_PASSWORD}" \
  postgres pg_restore \
    --username "${POSTGRES_USER}" \
    --dbname "${POSTGRES_DB}" \
    --clean \
    --if-exists \
    --no-owner \
    --no-privileges
