#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_env

echo "This deletes local development volumes. A PostgreSQL backup is required first."
"${SCRIPT_DIR}/backup-postgres.sh" || {
  echo "Pre-reset PostgreSQL backup failed; reset aborted." >&2
  exit 1
}

read -r -p "Delete ALL PostgreSQL, Redis, MinIO, and Mailpit development data? Type DELETE-ISS-DATA: " answer
[[ "${answer}" == "DELETE-ISS-DATA" ]] || { echo "Cancelled."; exit 1; }
compose down --volumes --remove-orphans
compose up -d
