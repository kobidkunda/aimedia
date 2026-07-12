#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_command sha256sum
require_command tar
require_env
load_env

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_DIR="${ROOT_DIR}/infrastructure/backups/minio/${STAMP}"
WORK_DIR="${OUT_DIR}/buckets"
mkdir -p "${OUT_DIR}"

docker run --rm --network iss-network \
  -e MINIO_ROOT_USER="${MINIO_ROOT_USER}" \
  -e MINIO_ROOT_PASSWORD="${MINIO_ROOT_PASSWORD}" \
  -e MINIO_BUCKET_UPLOADS="${MINIO_BUCKET_UPLOADS}" \
  -e MINIO_BUCKET_GENERATED="${MINIO_BUCKET_GENERATED}" \
  -e MINIO_BUCKET_THUMBNAILS="${MINIO_BUCKET_THUMBNAILS}" \
  -e MINIO_BUCKET_INVOICES="${MINIO_BUCKET_INVOICES}" \
  -e MINIO_BUCKET_EXPORTS="${MINIO_BUCKET_EXPORTS}" \
  -v "${WORK_DIR}:/backup" \
  --entrypoint /bin/sh \
  minio/mc:RELEASE.2025-04-16T18-13-26Z -ec '
  set -eu
  mc alias set iss http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"
  for bucket in "$MINIO_BUCKET_UPLOADS" "$MINIO_BUCKET_GENERATED" "$MINIO_BUCKET_THUMBNAILS" "$MINIO_BUCKET_INVOICES" "$MINIO_BUCKET_EXPORTS"; do
    mc mirror "iss/$bucket" "/backup/$bucket" >&2
  done
'

tar -C "${WORK_DIR}" -czf "${OUT_DIR}/minio-buckets.tar.gz" .
rm -rf "${WORK_DIR}"

sha256sum "${OUT_DIR}/minio-buckets.tar.gz" > "${OUT_DIR}/minio-buckets.tar.gz.sha256"
find "${ROOT_DIR}/infrastructure/backups/minio" -mindepth 1 -maxdepth 1 -type d -mtime "+${BACKUP_RETENTION_DAYS:-14}" -exec rm -rf {} +

echo "MinIO backup created: ${OUT_DIR}"
