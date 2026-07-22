#!/usr/bin/env bash
set -Eeuo pipefail
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_common.sh"

require_command docker
require_command openssl

docker compose version >/dev/null

append_if_missing() {
  local key="$1"
  local value="$2"
  if ! grep -q "^${key}=" "${ENV_FILE}"; then
    printf '%s=%s\n' "${key}" "${value}" >> "${ENV_FILE}"
    echo "Added missing ${key} to ${ENV_FILE}."
  fi
}

if [[ -f "${ENV_FILE}" ]]; then
  append_if_missing POSTGRES_BIND_IP 127.0.0.1
  append_if_missing REDIS_BIND_IP 127.0.0.1
  append_if_missing MINIO_BIND_IP 127.0.0.1
  append_if_missing MINIO_CONSOLE_BIND_IP 127.0.0.1
  append_if_missing MINIO_PUBLIC_ENDPOINT http://127.0.0.1:9000
  append_if_missing MINIO_INTERNAL_ENDPOINT http://127.0.0.1:9000
  append_if_missing MAILPIT_BIND_IP 127.0.0.1
  append_if_missing MAILPIT_UI_BIND_IP 127.0.0.1
  append_if_missing ADMINER_BIND_IP 127.0.0.1
  append_if_missing POSTGRES_APP_USER iss_app
  append_if_missing POSTGRES_APP_PASSWORD "$(openssl rand -hex 24)"
  append_if_missing POSTGRES_MIGRATION_USER iss_migrator
  append_if_missing POSTGRES_MIGRATION_PASSWORD "$(openssl rand -hex 24)"
  append_if_missing POSTGRES_BACKUP_USER iss_backup
  append_if_missing POSTGRES_BACKUP_PASSWORD "$(openssl rand -hex 24)"
  append_if_missing MINIO_BUCKET_UPLOADS iss-uploads
  append_if_missing MINIO_BUCKET_GENERATED iss-generated
  append_if_missing MINIO_BUCKET_THUMBNAILS iss-thumbnails
  append_if_missing MINIO_BUCKET_INVOICES iss-invoices
  append_if_missing MINIO_BUCKET_TEMP iss-temp
  append_if_missing MINIO_BUCKET_EXPORTS iss-exports
  append_if_missing APP_BASE_URL http://localhost:3000
  append_if_missing INTERNAL_API_TOKEN "$(openssl rand -hex 32)"
  append_if_missing ENCRYPTION_KEY_BASE64 "$(openssl rand -base64 32)"
  append_if_missing AUTHORIZATION_CONTEXT_SECRET "$(openssl rand -hex 32)"
  append_if_missing JOB_CONCURRENCY_GENERATION 2
  append_if_missing JOB_CONCURRENCY_MEDIA 2
  append_if_missing JOB_CONCURRENCY_SYSTEM 1
  append_if_missing CREDIT_GRACE_LIMIT 0
  append_if_missing FREE_TOOL_DAILY_LIMIT 20
  append_if_missing BETTER_AUTH_SECRET "$(openssl rand -hex 32)"
  append_if_missing BETTER_AUTH_URL "http://localhost:3000"
  append_if_missing SESSION_SECURE_COOKIES "false"
  append_if_missing ADMIN_EMAIL "admin@iss.media"
  append_if_missing ADMIN_PASSWORD "admin-secure-password-2026"
  append_if_missing CUSTOMER_EMAIL "customer@iss.media"
  append_if_missing CUSTOMER_PASSWORD "customer-secure-password-2026"
  chmod 600 "${ENV_FILE}"
  echo "${ENV_FILE} already exists; missing Stage 2 keys were added without changing existing secrets."
  exit 0
fi

POSTGRES_PASSWORD="$(openssl rand -hex 24)"
POSTGRES_APP_PASSWORD="$(openssl rand -hex 24)"
POSTGRES_MIGRATION_PASSWORD="$(openssl rand -hex 24)"
POSTGRES_BACKUP_PASSWORD="$(openssl rand -hex 24)"
REDIS_PASSWORD="$(openssl rand -hex 24)"
MINIO_ROOT_PASSWORD="$(openssl rand -hex 24)"
INTERNAL_API_TOKEN="$(openssl rand -hex 32)"
ENCRYPTION_KEY_BASE64="$(openssl rand -base64 32)"
AUTHORIZATION_CONTEXT_SECRET="$(openssl rand -hex 32)"
BETTER_AUTH_SECRET="$(openssl rand -hex 32)"

cat > "${ENV_FILE}" <<ENV
POSTGRES_BIND_IP=127.0.0.1
REDIS_BIND_IP=127.0.0.1
MINIO_BIND_IP=127.0.0.1
MINIO_CONSOLE_BIND_IP=127.0.0.1
MINIO_PUBLIC_ENDPOINT=http://127.0.0.1:9000
MINIO_INTERNAL_ENDPOINT=http://127.0.0.1:9000
MAILPIT_BIND_IP=127.0.0.1
MAILPIT_UI_BIND_IP=127.0.0.1
ADMINER_BIND_IP=127.0.0.1
POSTGRES_DB=iss
POSTGRES_USER=iss_bootstrap
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
POSTGRES_APP_USER=iss_app
POSTGRES_APP_PASSWORD=${POSTGRES_APP_PASSWORD}
POSTGRES_MIGRATION_USER=iss_migrator
POSTGRES_MIGRATION_PASSWORD=${POSTGRES_MIGRATION_PASSWORD}
POSTGRES_BACKUP_USER=iss_backup
POSTGRES_BACKUP_PASSWORD=${POSTGRES_BACKUP_PASSWORD}
POSTGRES_PORT=5432
REDIS_PASSWORD=${REDIS_PASSWORD}
REDIS_PORT=6379
REDIS_MAXMEMORY=1gb
MINIO_ROOT_USER=iss_admin
MINIO_ROOT_PASSWORD=${MINIO_ROOT_PASSWORD}
MINIO_API_PORT=9000
MINIO_CONSOLE_PORT=9001
MINIO_BUCKET_UPLOADS=iss-uploads
MINIO_BUCKET_GENERATED=iss-generated
MINIO_BUCKET_THUMBNAILS=iss-thumbnails
MINIO_BUCKET_INVOICES=iss-invoices
MINIO_BUCKET_TEMP=iss-temp
MINIO_BUCKET_EXPORTS=iss-exports
MAILPIT_SMTP_PORT=1025
MAILPIT_UI_PORT=8025
ADMINER_PORT=8080
BACKUP_RETENTION_DAYS=14
APP_BASE_URL=http://localhost:3000
INTERNAL_API_TOKEN=${INTERNAL_API_TOKEN}
ENCRYPTION_KEY_BASE64=${ENCRYPTION_KEY_BASE64}
JOB_CONCURRENCY_GENERATION=2
JOB_CONCURRENCY_MEDIA=2
JOB_CONCURRENCY_SYSTEM=1
CREDIT_GRACE_LIMIT=0
FREE_TOOL_DAILY_LIMIT=20
BETTER_AUTH_SECRET=${BETTER_AUTH_SECRET}
BETTER_AUTH_URL=http://localhost:3000
SESSION_SECURE_COOKIES=false
AUTHORIZATION_CONTEXT_SECRET=${AUTHORIZATION_CONTEXT_SECRET}
ADMIN_EMAIL=admin@iss.media
ADMIN_PASSWORD=admin-secure-password-2026
CUSTOMER_EMAIL=customer@iss.media
CUSTOMER_PASSWORD=customer-secure-password-2026
ENV
chmod 600 "${ENV_FILE}"

echo "Created ${ENV_FILE} with generated development credentials."
echo "Run ./infrastructure/scripts/generate-app-env.sh to create an application env file."
echo "To allow trusted LAN access, change only the specific *_BIND_IP variables needed and configure the host firewall."
