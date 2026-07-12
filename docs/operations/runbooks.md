# Runbooks

## Start local dependencies

```sh
./infrastructure/scripts/start.sh
./infrastructure/scripts/health.sh
```

If `.env` does not exist yet, run:

```sh
./infrastructure/scripts/bootstrap.sh
./infrastructure/scripts/generate-app-env.sh
```

## Database migrate

```sh
pnpm install
pnpm db:generate
pnpm db:migrate
```

The root database scripts load `.env.application.local` automatically. `db:migrate`
temporarily maps its `MIGRATION_DATABASE_URL` to Prisma's `DATABASE_URL`, so schema
changes use the least-privilege migration role while application commands retain the
application role. Regenerate the file after rotating either database credential.

## Workers

```sh
pnpm worker:generation
pnpm worker:media
pnpm worker:system
```

## Backup PostgreSQL

```sh
./infrastructure/scripts/backup-postgres.sh
```

## Restore PostgreSQL

```sh
./infrastructure/scripts/restore-postgres.sh infrastructure/backups/<file>.dump
```

## Backup and Restore MinIO

```sh
./infrastructure/scripts/backup-minio.sh
./infrastructure/scripts/restore-minio.sh infrastructure/backups/minio/<timestamp>
```

## Disaster Drill

```sh
./infrastructure/scripts/disaster-drill.sh
```

Evidence is written under `infrastructure/backups/disaster-drills/`.

## Common incidents

- Queue stuck: check Redis, restart worker, inspect failed BullMQ jobs.
- Provider errors: disable provider/model, review audit logs, refund failed jobs if needed.
- Credit mismatch: reconcile `CreditLedger` by `createdAt`, never mutate old ledger rows.
- Object leak: rotate bucket credentials, revoke public policy, audit signed URL callers.
- Storage full: stop upload/export workers, run MinIO backup, clear only temporary bucket prefixes that have passed retention.
