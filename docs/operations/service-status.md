# Admin Service Status

The admin **Platform → Service status** page is the live operational view for
ISS dependencies. It is available at `/admin/status` and its JSON source is
`GET /api/admin/status`.

## What is checked

Checks run in parallel and each check has a 5-second timeout. A failure in one
check does not prevent the other rows from rendering.

- PostgreSQL: `SELECT 1` through Prisma.
- Redis: authenticated `PING` through the configured `REDIS_URL`.
- MinIO/S3: `HeadBucket` against the configured uploads bucket. This is a
  transport and permission check; it does not create a health object.
- Mailpit: the Docker service's HTTP info endpoint in development, when
  reachable at `MAILPIT_STATUS_URL` or the default local port.
- Adminer: checked only when `ADMINER_STATUS_URL` is configured; otherwise it
  is marked disabled because the Compose tools profile is optional.
- Web API: `GET /api/health?full=1` using `APP_URL` or the local development
  URL.
- BullMQ queues: each configured queue is opened and queried for job counts.
- BullMQ workers: each queue is queried for connected workers.
- Provider adapters: every database-configured provider is checked through its
  existing adapter `health()` method. Credentials remain server-side and are
  never returned to the page or logs.
- Capability coverage: every required capability is represented, including
  LLM/text generation, text-to-image, image-to-image, text-to-video,
  image-to-video, TTS (`text_to_audio`), and STT (`speech_to_text`). A missing
  provider is shown as **Not configured** rather than being hidden.

Docker's Unix socket is intentionally not used by the web application. Docker
container metadata can only be added later through a restricted read-only
proxy, not by mounting `/var/run/docker.sock` into the app.

## Status meanings

- **Operational:** the probe succeeded within 1 second.
- **Degraded:** the probe succeeded but took longer than 1 second.
- **Down:** the probe failed or timed out.
- **Disabled:** the dependency is intentionally disabled or optional.
- **Not configured:** the platform capability has no registered provider/model.

The API returns HTTP 503 when at least one probe is down. The page still
renders all available rows and displays the failing probe's safe message.

## Adding a probe

1. Add a server-side probe function in
   `applications/web/src/lib/service-status.ts`.
2. Wrap it in `runProbe` so the 5-second timeout and failure conversion remain
   consistent.
3. Add it to the `probes` list with a stable id, group, label, and detail.
4. Add a unit test with the dependency mocked; tests must not open real network
   connections.
5. Keep credentials, tokens, request bodies, and full provider URLs out of
   structured logs.
