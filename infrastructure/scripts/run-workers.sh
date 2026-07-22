#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"

# Start all BullMQ worker processes (generation, media, system) with the
# application environment loaded so they connect to the same Redis instance
# the web app enqueues to. Without these processes the service-status probe
# reports "no workers connected" for each queue.

if [[ ! -f "${APP_ENV_FILE}" ]]; then
  echo "Missing ${APP_ENV_FILE}. Run ./infrastructure/scripts/generate-app-env.sh first." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "${APP_ENV_FILE}"
set +a

WORKERS=("generation" "media" "system")
PIDS=()

cleanup() {
  trap - EXIT INT TERM
  for pid in "${PIDS[@]}"; do
    if kill -0 "${pid}" 2>/dev/null; then
      kill -15 "${pid}" 2>/dev/null || true
    fi
  done
}
trap cleanup EXIT INT TERM

for name in "${WORKERS[@]}"; do
  echo "Starting ${name} worker..."
  corepack pnpm --filter "@iss/worker-${name}" start &
  PIDS+=("$!")
done

echo "Started ${#PIDS[@]} worker process(es): ${PIDS[*]}"

# Exit as soon as any worker exits so a crash is visible instead of silently
# leaving a queue without a connected worker.
wait -n
echo "A worker process exited; shutting down the rest." >&2
exit 1
