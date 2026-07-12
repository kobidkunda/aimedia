#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_command sha256sum
require_env
load_env

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
EVIDENCE_DIR="${ROOT_DIR}/infrastructure/backups/disaster-drills/${STAMP}"
mkdir -p "${EVIDENCE_DIR}"

"${SCRIPT_DIR}/backup-postgres.sh" | tee "${EVIDENCE_DIR}/postgres-backup.log"

OBJECT_FILE="${EVIDENCE_DIR}/sample-object.txt"
printf 'iss disaster drill %s\n' "${STAMP}" > "${OBJECT_FILE}"
sha256sum "${OBJECT_FILE}" > "${EVIDENCE_DIR}/sample-object.sha256"

compose exec -T minio sh -c 'cat >/tmp/sample-object.txt' < "${OBJECT_FILE}"
docker run --rm --network iss-network \
  -e MINIO_ROOT_USER="${MINIO_ROOT_USER}" \
  -e MINIO_ROOT_PASSWORD="${MINIO_ROOT_PASSWORD}" \
  -v "${OBJECT_FILE}:/tmp/sample-object.txt:ro" \
  --entrypoint /bin/sh \
  minio/mc:RELEASE.2025-04-16T18-13-26Z -ec '
  mc alias set iss http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"
  mc cp /tmp/sample-object.txt "iss/'"${MINIO_BUCKET_TEMP:-iss-temp}"'/drills/'"${STAMP}"'/sample-object.txt"
  mc stat "iss/'"${MINIO_BUCKET_TEMP:-iss-temp}"'/drills/'"${STAMP}"'/sample-object.txt"
' | tee "${EVIDENCE_DIR}/minio-object.log"

"${SCRIPT_DIR}/backup-minio.sh" | tee "${EVIDENCE_DIR}/minio-backup.log"

cat > "${EVIDENCE_DIR}/README.md" <<EOF
# Disaster Drill ${STAMP}

- PostgreSQL backup command completed; see \`postgres-backup.log\`.
- Sample MinIO object uploaded to \`${MINIO_BUCKET_TEMP:-iss-temp}/drills/${STAMP}/sample-object.txt\`.
- Sample checksum recorded in \`sample-object.sha256\`.
- MinIO backup command completed; see \`minio-backup.log\`.
- Restore PostgreSQL into a clean environment with \`./infrastructure/scripts/restore-postgres.sh <backup.dump>\`.
- Restore MinIO into a clean environment with \`./infrastructure/scripts/restore-minio.sh infrastructure/backups/minio/<timestamp>\`.
EOF

echo "Disaster drill evidence: ${EVIDENCE_DIR}"
