#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_env

if [[ "${1:-}" == "--tools" ]]; then
  compose --profile tools up -d --remove-orphans
else
  compose up -d --remove-orphans
fi

if compose ps --status running --services | grep -qx 'postgres'; then
  "${SCRIPT_DIR}/sync-postgres-roles.sh"
fi

compose ps

load_env
cat <<OUT

Infrastructure endpoints:
  PostgreSQL: ${POSTGRES_BIND_IP:-127.0.0.1}:${POSTGRES_PORT}
  Redis:      ${REDIS_BIND_IP:-127.0.0.1}:${REDIS_PORT}
  MinIO API:  http://${MINIO_BIND_IP:-127.0.0.1}:${MINIO_API_PORT}
  MinIO UI:   http://${MINIO_CONSOLE_BIND_IP:-127.0.0.1}:${MINIO_CONSOLE_PORT}
  Mailpit:    http://${MAILPIT_UI_BIND_IP:-127.0.0.1}:${MAILPIT_UI_PORT}
OUT
