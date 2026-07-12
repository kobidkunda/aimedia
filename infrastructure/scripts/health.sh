#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_env

failed=0
check() {
  local service="$1"
  local id status
  id="$(compose ps -q "${service}")"
  if [[ -z "${id}" ]]; then
    printf '%-12s %s\n' "${service}:" "not running"
    failed=1
    return
  fi
  status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "${id}")"
  printf '%-12s %s\n' "${service}:" "${status}"
  [[ "${status}" == "healthy" ]] || failed=1
}

check postgres
check redis
check minio

# minio-init is a one-shot init job that exits after creating buckets.
# It is expected to be absent from `compose ps` once completed.
init_id="$(compose ps -q minio-init)"
if [[ -z "${init_id}" ]]; then
  printf '%-12s %s\n' "minio-init:" "completed (no running container)"
else
  status="$(docker inspect --format '{{.State.Status}}' "${init_id}")"
  exit_code="$(docker inspect --format '{{.State.ExitCode}}' "${init_id}")"
  printf '%-12s %s\n' "minio-init:" "${status} (${exit_code})"
  [[ "${status}" == "exited" && "${exit_code}" == "0" ]] || failed=1
fi

check mailpit

echo
docker system df --format 'Docker disk: {{.Type}} {{.Size}} reclaimable={{.Reclaimable}}' || true
docker volume ls --filter name=iss- --format 'Volume: {{.Name}}' || true
exit "${failed}"
