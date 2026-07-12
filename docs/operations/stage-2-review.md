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
- MinIO private buckets cover uploads, generated files, thumbnails, invoices, temp and exports.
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

To be refreshed at the end of Stage 2:

```bash
docker compose --env-file infrastructure/.env.example -f infrastructure/compose.yaml config
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm lint
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm typecheck
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm test
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm build
```
