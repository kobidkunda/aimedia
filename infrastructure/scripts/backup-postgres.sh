#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_env

load_env

mkdir -p "${ROOT_DIR}/infrastructure/backups/postgres"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="${ROOT_DIR}/infrastructure/backups/postgres/iss-${STAMP}.dump"

"${SCRIPT_DIR}/sync-postgres-roles.sh" >/dev/null

compose exec -T \
  -e PGPASSWORD="${POSTGRES_BACKUP_PASSWORD:-${POSTGRES_PASSWORD}}" \
  postgres pg_dump \
    --username "${POSTGRES_BACKUP_USER:-${POSTGRES_USER}}" \
    --dbname "${POSTGRES_DB}" \
    --format custom \
    --no-owner \
    --no-privileges > "${OUT}"

find "${ROOT_DIR}/infrastructure/backups/postgres" \
  -type f -name '*.dump' -mtime "+${BACKUP_RETENTION_DAYS:-14}" -delete

echo "Backup created: ${OUT}"
