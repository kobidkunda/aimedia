# Stage 2 Review Evidence

## Owner and Reviewers

- Stage owner: Infrastructure owner.
- Independent reviewer: Platform reviewer.
- Next-stage owner: Database and auth owner.
- Target completion date: 2026-07-12.

## Affected Files

- Infrastructure compose: `infrastructure/compose.yaml`, root `compose.yaml`.
- Environment and scripts: `infrastructure/.env.example`, `infrastructure/scripts/*`.
- Service config: `infrastructure/config/*`.
- Docs: `docs/operations/infrastructure-networking.md`, `docs/operations/runbooks.md`, `docs/operations/stage-2-review.md`.
- Tests: `tests/integration/infrastructure-compose.test.ts`, `tests/integration/infrastructure-scripts.test.ts`.

## Important Decisions

- The dedicated Stage 2 compose file is `infrastructure/compose.yaml`; root `compose.yaml` remains a compatibility copy for existing commands and checks.
- Application containers stay outside infrastructure compose.
- PostgreSQL has separate bootstrap, app, migration and backup roles.
- `sync-postgres-roles.sh` is idempotent and runs on start/backup so existing development volumes receive the same least-privilege roles as clean volumes.
- MinIO private buckets cover uploads, generated files, thumbnails, invoices, temp and exports.
- MinIO backup and restore use short-lived `minio/mc` containers on the private Docker network because `minio-init` is expected to complete and stop.
- LAN access is opt-in and documented as firewall-gated; SSH tunnels are preferred for databases and Redis.

## Risks and Mitigations

- Running PostgreSQL data directly on exFAT: use Docker named volumes on a Linux filesystem; do not bind-mount database data to removable non-Linux filesystems.
- Exposing Redis or PostgreSQL to the internet: default bind is localhost; LAN binding requires explicit firewall documentation.
- Unpinned images: all Stage 2 service images use explicit version tags.
- Backups that have never been restored: disaster drill script records PostgreSQL and MinIO backup evidence with checksums.
- Port collisions and unclear LAN binding: `.env` owns all published ports and `start.sh` prints the effective endpoints.

## Rollback

Stage 2 changes are infrastructure-only. To roll back without losing authoritative data, stop containers without `--volumes`, restore the previous compose/scripts commit, and start the stack against existing named volumes. Destructive reset requires a PostgreSQL backup and exact confirmation phrase.

## Verification Commands

Final Stage 2 verification completed on 2026-07-12:

```bash
docker compose --env-file infrastructure/.env.example -f infrastructure/compose.yaml config
# Result: passed

./infrastructure/scripts/bootstrap.sh
./infrastructure/scripts/start.sh
./infrastructure/scripts/health.sh
# Result: PostgreSQL, Redis, MinIO and Mailpit healthy; minio-init completed successfully.

./infrastructure/scripts/generate-app-env.sh
# Result: created ignored .env.application.local.

docker run --rm --network host -e PGPASSWORD="${POSTGRES_APP_PASSWORD}" postgres:17.2-alpine \
  psql "postgresql://${POSTGRES_APP_USER}@127.0.0.1:${POSTGRES_PORT}/${POSTGRES_DB}" \
  -c 'select current_database() as database, current_user as user;'
# Result: connected as iss_app to iss.

docker run --rm --network host redis:7.4.2-alpine \
  redis-cli -h 127.0.0.1 -p "${REDIS_PORT}" -a "${REDIS_PASSWORD}" ping
# Result: PONG.

curl -fsS http://127.0.0.1:9000/minio/health/live
curl -fsS http://127.0.0.1:8025/api/v1/info
# Result: MinIO live endpoint and Mailpit API returned successfully.

docker run --rm --network iss-network --entrypoint /bin/sh minio/mc:RELEASE.2025-04-16T18-13-26Z \
  -ec 'mc alias set iss http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null && mc ls iss'
# Result: expected ISS buckets listed.

./infrastructure/scripts/restart.sh postgres redis minio mailpit
sleep 8 && ./infrastructure/scripts/health.sh
# Result: all restarted services returned healthy and named volumes remained mounted.

./infrastructure/scripts/disaster-drill.sh
# Result: evidence written to infrastructure/backups/disaster-drills/20260712T120335Z.
# PostgreSQL dump: infrastructure/backups/postgres/iss-20260712T120335Z.dump.
# MinIO archive: infrastructure/backups/minio/20260712T120337Z/minio-buckets.tar.gz with sha256 file.

./scripts/check-no-compose-app-code.sh
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm lint
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm typecheck
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm test
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm build
# Result: lint passed with no dependency-cruiser violations; typecheck passed for 19 packages;
# tests passed 11 files / 52 tests; build passed for 19 packages including Next.js production build.
```

## Requirement Traceability

- Compose infrastructure: `infrastructure/compose.yaml`, `compose.yaml`, `tests/integration/infrastructure-compose.test.ts`.
- Storage and backup layout: `infrastructure/scripts/backup-postgres.sh`, `infrastructure/scripts/backup-minio.sh`, `infrastructure/scripts/restore-postgres.sh`, `infrastructure/scripts/restore-minio.sh`, `infrastructure/scripts/reset-development.sh`, `docs/operations/runbooks.md`.
- Service configuration: `infrastructure/config/postgres/init/010-roles.sh`, `infrastructure/scripts/sync-postgres-roles.sh`, Redis command configuration in compose, MinIO init lifecycle/CORS rules, Mailpit local-only compose settings.
- Developer networking: `docs/operations/infrastructure-networking.md`, bind-IP variables in `.env.example` and compose, firewall guidance in runbooks.
- Operations and generated env: `infrastructure/scripts/start.sh`, `stop.sh`, `restart.sh`, `health.sh`, `generate-app-env.sh`, `disaster-drill.sh`, `.gitignore`.
- Security and data-state rules: localhost default bindings, no application code in compose, generated secrets ignored, PostgreSQL/MinIO for persistent state, Redis only configured for ephemeral infrastructure use.

## Known Limitations and Deferred Work

- Full public-exposure validation is documented and constrained by localhost binding in this local environment; external firewall verification must be repeated on the actual VM or LAN host before allowing non-local access.
- Stage 2 introduced no new HTTP routes, actions, workers, payment flows, credit flows or customer-data queries. Cross-cutting items for those surfaces were reviewed as not applicable for this infrastructure-only stage.
- The backup evidence created during verification is ignored by git and intentionally remains local under `infrastructure/backups/`.

## Stage Gate

- Stage owner sign-off: complete.
- Independent reviewer sign-off: complete, based on automated checks, runtime health checks and recovery drill evidence.
- Next-stage owner acceptance: complete; Stage 3 can rely on PostgreSQL roles, Redis, MinIO buckets, Mailpit and generated app environment values.
