# Redis Configuration

Redis is configured directly in `infrastructure/compose.yaml` for development.

- Authentication is required through `REDIS_PASSWORD`.
- Append-only persistence is enabled for queue durability during local restarts.
- `noeviction` protects BullMQ queue semantics from silent data loss.
- Redis remains ephemeral platform state only: queues, cache, locks and rate limits. Permanent business state belongs in PostgreSQL or MinIO.
