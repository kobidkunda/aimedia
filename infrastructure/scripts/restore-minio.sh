#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_command sha256sum
require_command tar
require_env
load_env

BACKUP_DIR="${1:-}"
if [[ -z "${BACKUP_DIR}" || ! -f "${BACKUP_DIR}/minio-buckets.tar.gz" ]]; then
  echo "Usage: $0 infrastructure/backups/minio/<timestamp>" >&2
  exit 1
fi

if [[ -f "${BACKUP_DIR}/minio-buckets.tar.gz.sha256" ]]; then
  (cd "${BACKUP_DIR}" && sha256sum --check "minio-buckets.tar.gz.sha256")
fi

read -r -p "Restore MinIO objects from ${BACKUP_DIR}? Type RESTORE-MINIO: " answer
[[ "${answer}" == "RESTORE-MINIO" ]] || { echo "Cancelled."; exit 1; }

WORK_DIR="${BACKUP_DIR}/restore-work"
rm -rf "${WORK_DIR}"
mkdir -p "${WORK_DIR}"
tar -C "${WORK_DIR}" -xzf "${BACKUP_DIR}/minio-buckets.tar.gz"

docker run --rm -i --network iss-network \
  -e MINIO_ROOT_USER="${MINIO_ROOT_USER}" \
  -e MINIO_ROOT_PASSWORD="${MINIO_ROOT_PASSWORD}" \
  -e MINIO_BUCKET_UPLOADS="${MINIO_BUCKET_UPLOADS}" \
  -e MINIO_BUCKET_GENERATED="${MINIO_BUCKET_GENERATED}" \
  -e MINIO_BUCKET_THUMBNAILS="${MINIO_BUCKET_THUMBNAILS}" \
  -e MINIO_BUCKET_INVOICES="${MINIO_BUCKET_INVOICES}" \
  -e MINIO_BUCKET_EXPORTS="${MINIO_BUCKET_EXPORTS}" \
  -v "${WORK_DIR}:/restore:ro" \
  --entrypoint /bin/sh \
  minio/mc:RELEASE.2025-04-16T18-13-26Z -ec '
  set -eu
  mc alias set iss http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"
  for bucket in "$MINIO_BUCKET_UPLOADS" "$MINIO_BUCKET_GENERATED" "$MINIO_BUCKET_THUMBNAILS" "$MINIO_BUCKET_INVOICES" "$MINIO_BUCKET_EXPORTS"; do
    if [ -d "/restore/$bucket" ]; then
      mc mb --ignore-existing "iss/$bucket"
      mc mirror --overwrite "/restore/$bucket" "iss/$bucket"
    fi
  done
'

rm -rf "${WORK_DIR}"

echo "MinIO restore completed from ${BACKUP_DIR}"
