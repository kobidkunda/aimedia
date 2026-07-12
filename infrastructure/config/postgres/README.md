# PostgreSQL Configuration

The development database starts with a bootstrap superuser and creates separate least-privilege roles:

- `POSTGRES_APP_USER`: application runtime role.
- `POSTGRES_MIGRATION_USER`: migration role with schema creation privileges.
- `POSTGRES_BACKUP_USER`: backup role used by `backup-postgres.sh`.

Role creation is idempotent in `init/010-roles.sh` and runs only on a fresh PostgreSQL volume. Application schema changes still belong in Prisma migrations, not init scripts.
