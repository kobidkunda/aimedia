#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"

# Source environment variables before starting ngrok so they are available (e.g. NGROK_AUTHTOKEN)
if [[ -f "${APP_ENV_FILE}" ]]; then
  set -a
  source "${APP_ENV_FILE}"
  set +a
fi

if [[ -f "${ENV_FILE}" ]]; then
  set -a
  source "${ENV_FILE}"
  set +a
fi

PORT="3000"
if [[ "$#" -gt 0 ]]; then
  case "${1:-}" in
    -p|--port)
      PORT="${2:-}"
      ;;
    *)
      PORT="$1"
      ;;
  esac
fi

if [[ ! "${PORT}" =~ ^[0-9]+$ ]]; then
  echo "Usage: $0 [PORT|-p PORT|--port PORT]" >&2
  exit 2
fi

# Find any process bound to the specified port using both lsof and ss
PID=$(lsof -t -i :"$PORT" 2>/dev/null || true)
if [[ -z "$PID" ]]; then
  # Fallback to ss-based pid extraction
  PID=$(ss -lptn "sport = :$PORT" 2>/dev/null | grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u | tr '\n' ' ' || true)
fi

# Trim whitespace
PID=$(echo "$PID" | xargs)

if [[ -n "$PID" ]]; then
  echo "Port $PORT is already in use by process(es): $PID. Stopping them..."
  # Clean list to pass as arguments to kill
  kill -15 $PID 2>/dev/null || true
  sleep 2
  kill -9 $PID 2>/dev/null || true
  echo "Stopped existing process(es) on port $PORT."
fi

# Kill any existing ngrok processes
PID_NGROK=$(pgrep -f "ngrok http" || true)
if [[ -n "$PID_NGROK" ]]; then
  echo "Stopping existing ngrok tunnel(s)..."
  kill -15 $PID_NGROK 2>/dev/null || true
  sleep 1
  kill -9 $PID_NGROK 2>/dev/null || true
fi

# Clean up next build caching to avoid bundle corruption
rm -rf "${ROOT_DIR}/applications/web/.next"

# Start ngrok in background
NGROK_BIN="${ROOT_DIR}/node_modules/.bin/ngrok"
if [[ ! -x "${NGROK_BIN}" ]]; then
  echo "Missing ngrok binary at ${NGROK_BIN}. Run corepack pnpm install first." >&2
  exit 1
fi

echo "Starting ngrok tunnel for port $PORT..."
if [[ -n "${NGROK_AUTHTOKEN:-}" ]]; then
  # Auto authentication if token is provided
  setsid "${NGROK_BIN}" config add-authtoken "$NGROK_AUTHTOKEN" >/dev/null 2>&1 || true
fi

# Start tunnel with pooling-enabled to support multi-agent/concurrent usage of the same authtoken
setsid "${NGROK_BIN}" http "$PORT" --pooling-enabled > "${ROOT_DIR}/ngrok.log" 2>&1 &
NGROK_PID=$!

DEV_PID=""
cleanup() {
  trap - EXIT INT TERM
  if [[ -n "${DEV_PID}" ]] && kill -0 "${DEV_PID}" 2>/dev/null; then
    kill -15 "${DEV_PID}" 2>/dev/null || true
  fi
  if [[ -n "${NGROK_PID}" ]] && kill -0 "${NGROK_PID}" 2>/dev/null; then
    kill -15 "-${NGROK_PID}" 2>/dev/null || kill -15 "${NGROK_PID}" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "Retrieving ngrok public URL..."
NGROK_URL=""
for i in {1..20}; do
  sleep 0.5
  NGROK_URL=$(curl -fsS http://127.0.0.1:4040/api/tunnels 2>/dev/null | node -e "let d=''; process.stdin.on('data', c => d += c); process.stdin.on('end', () => { const tunnels = JSON.parse(d).tunnels || []; const tunnel = tunnels.find((t) => t.proto === 'https') || tunnels[0]; if (tunnel?.public_url) console.log(tunnel.public_url); });" 2>/dev/null || true)
  if [[ -n "$NGROK_URL" ]]; then
    break
  fi
done

if [[ -n "$NGROK_URL" ]]; then
  echo "============================================="
  echo "ngrok tunnel is ACTIVE"
  echo "Public URL: $NGROK_URL"
  echo "============================================="
else
  echo "Warning: Failed to retrieve ngrok public URL."
  echo "Please check ${ROOT_DIR}/ngrok.log. If authentication failed, configure NGROK_AUTHTOKEN in .env"
fi

echo "Starting the application dev server on 0.0.0.0:$PORT..."
"${SCRIPT_DIR}/run-with-app-env.sh" corepack pnpm dev:web -p "$PORT" &
DEV_PID=$!
wait "${DEV_PID}"
