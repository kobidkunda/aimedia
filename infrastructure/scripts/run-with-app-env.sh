#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"

if [[ ! -f "${APP_ENV_FILE}" ]]; then
  echo "Missing ${APP_ENV_FILE}. Run ./infrastructure/scripts/generate-app-env.sh first." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "${APP_ENV_FILE}"
set +a

if [[ "${1:-}" == "--migration" ]]; then
  if [[ -z "${MIGRATION_DATABASE_URL:-}" ]]; then
    echo "MIGRATION_DATABASE_URL is missing from ${APP_ENV_FILE}. Regenerate it." >&2
    exit 1
  fi
  export DATABASE_URL="${MIGRATION_DATABASE_URL}"
  shift
fi

if [[ "$#" -eq 0 ]]; then
  echo "Usage: $0 [--migration] command [args...]" >&2
  exit 2
fi

exec "$@"
