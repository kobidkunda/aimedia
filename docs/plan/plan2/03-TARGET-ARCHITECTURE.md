# Target Production Architecture

## 1. Trust boundary

```mermaid
flowchart LR
  B[Browser] -->|session + CSRF-safe request| W[Next.js Web/API]
  W -->|Prisma transaction| P[(PostgreSQL)]
  W -->|outbox| P
  O[Outbox Publisher] --> R[(Redis/BullMQ)]
  R --> G[Generation Worker]
  R --> M[Media Worker]
  R --> S[System Worker]
  G -->|internal authenticated call| A[Mock AI Provider]
  G -->|stream output| Q[Quarantine/Generated Bucket]
  M -->|download/process/upload| Q
  Q --> X[Validation + Metadata + Thumbnail]
  X --> AS[(Permanent Asset Bucket)]
  X --> P
  W -->|short-lived signed URL| AS
```

The browser never receives provider credentials and never calls a provider directly.

## 2. Runtime services

- `applications/web`: pages, server components, route handlers, session resolution, authorization, command validation, signed URL issuance.
- `applications/mock-openai`: internal deterministic mock provider with capability contract, latency/failure injection in test, fixture hosting, health.
- `applications/worker-generation`: provider routing, attempts, mock provider calls, output ingestion, job lifecycle, reservation settlement/release.
- `applications/worker-media`: storage-backed Sharp/FFmpeg operations and metadata/thumbnail work.
- `applications/worker-system`: outbox publication, notifications, emails, invoices, cleanup, reservation reconciliation, usage grants, backups/checks where appropriate.
- PostgreSQL: authoritative product, permission, job, asset, and financial state.
- Redis/BullMQ: transport and execution coordination, not the system of record.
- MinIO/S3: original uploads, generated outputs, derivatives, thumbnails/posters, invoice PDFs, temporary/quarantine objects.

## 3. Command flow

1. API resolves authenticated user and active workspace.
2. API validates request with shared Zod schema.
3. API checks capability, project ownership/membership, entitlement, quota, balance, file safety, moderation, and idempotency.
4. One DB transaction creates immutable job scope, reservation, and queue outbox.
5. Publisher sends the outbox message with signed authorization envelope.
6. Worker claims the job once, records an attempt, and executes.
7. Output is ingested and committed as durable assets.
8. Reservation is settled only after durable asset commit.
9. Notification/activity/audit are written.
10. Client observes status via controlled polling or SSE.

## 4. Upload flow

```mermaid
sequenceDiagram
  participant U as User Browser
  participant A as Platform API
  participant D as PostgreSQL
  participant S as MinIO
  participant M as Media Worker
  U->>A: POST /api/uploads/init
  A->>D: create UploadSession
  A-->>U: signed PUT URL + session ID
  U->>S: PUT bytes
  U->>A: POST /api/uploads/{id}/complete
  A->>S: HEAD object
  A->>D: mark uploaded/queued
  A->>M: outbox -> metadata/scan job
  M->>S: read/sniff/process/promote
  M->>D: create Asset + Version + thumbnail
  A-->>U: active asset
```

## 5. Credit invariant

- Reservation decreases available credits and increases reserved credits exactly once.
- Settlement decreases reserved credits and records spend without a second available-balance debit.
- Release restores available credits from a pending reservation exactly once.
- `SETTLED` and `RELEASED` are mutually exclusive terminal reservation states.
- All balance mutation is serialized through row lock/version or PostgreSQL advisory lock.

## 6. Asset invariant

- A successful job must reference one or more durable output assets.
- An active asset must reference an object that exists.
- User-facing output never points at a worker-local path.
- Temporary/quarantine objects have TTL and reconciliation.
- Signed URLs are short-lived and issued only after authorization.

## 7. Job invariant

- State transitions use a central state machine.
- Every provider attempt is recorded.
- Idempotency is schema-enforced.
- Cancellation has an explicit request and cooperative worker checkpoints.
- Retries cannot duplicate charges or assets.
- Provider success followed by storage/DB failure is recoverable through the output-ingestion saga.
