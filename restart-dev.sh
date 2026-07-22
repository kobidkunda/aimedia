#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RUNTIME_DIR="${ROOT_DIR}/.run"
WEB_PID_FILE="${RUNTIME_DIR}/web.pid"
WORKERS_PID_FILE="${RUNTIME_DIR}/workers.pid"
WEB_LOG="${RUNTIME_DIR}/web.log"
WORKERS_LOG="${RUNTIME_DIR}/workers.log"

read -r -p "Restart this project's Docker infrastructure? [y/N] " answer
case "${answer,,}" in
  y|yes) ;;
  *)
    echo "Restart cancelled."
    exit 0
    ;;
esac

cd "${ROOT_DIR}"

stop_process_group() {
  local name="$1"
  local pid_file="$2"
  local pid

  [[ -f "${pid_file}" ]] || return 0
  pid="$(<"${pid_file}")"
  rm -f "${pid_file}"

  if kill -0 "${pid}" 2>/dev/null; then
    echo "Stopping ${name}..."
    kill -TERM -- "-${pid}" 2>/dev/null || kill -TERM "${pid}" 2>/dev/null || true
    for _ in {1..20}; do
      kill -0 "${pid}" 2>/dev/null || return 0
      sleep 0.25
    done
    kill -KILL -- "-${pid}" 2>/dev/null || kill -KILL "${pid}" 2>/dev/null || true
  fi
}

mkdir -p "${RUNTIME_DIR}"
stop_process_group "web development server" "${WEB_PID_FILE}"
stop_process_group "local workers" "${WORKERS_PID_FILE}"

./infrastructure/scripts/restart.sh

: >"${WEB_LOG}"
: >"${WORKERS_LOG}"

echo "Starting web development server..."
setsid corepack pnpm dev:web >>"${WEB_LOG}" 2>&1 &
echo "$!" >"${WEB_PID_FILE}"

echo "Starting local workers..."
setsid corepack pnpm worker:all >>"${WORKERS_LOG}" 2>&1 &
echo "$!" >"${WORKERS_PID_FILE}"

echo "Streaming application logs. Press Ctrl-C to stop following logs; the applications keep running."
tail -n 200 -F "${WEB_LOG}" "${WORKERS_LOG}"
