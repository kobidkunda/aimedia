#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"
require_command docker
require_env
SERVICE="${1:-}"
if [[ -n "${SERVICE}" ]]; then
  compose logs -f --tail=200 "${SERVICE}"
else
  compose logs -f --tail=200
fi
