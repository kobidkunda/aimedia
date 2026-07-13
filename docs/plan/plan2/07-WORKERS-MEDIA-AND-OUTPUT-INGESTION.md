# Workers, Media, and Output Ingestion

## Generation worker

### Replace current behavior

The current worker reserves credits, calls a provider, debits again during settlement, and stores provider output JSON directly on the Job. Replace this with:

1. claim and transition through central state service;
2. load immutable actor/workspace/billing scope;
3. create JobAttempt;
4. verify active reservation;
5. call provider adapter with operation-specific timeout;
6. classify retryable/non-retryable result;
7. ingest every output into storage;
8. create durable assets and lineage;
9. mark job success;
10. settle pending reservation without a second debit;
11. notify/audit/activity;
12. on failure/cancel, release pending reservation once.

## Media worker

### Current defect

The current default output is created inside `withTempDir` and returned after the temporary directory is deleted. It also accepts arbitrary local `inputPath`, does not download an authorized storage object, and does not upload a result.

### Correct flow

- Job data uses asset IDs/storage object descriptors, never a browser-supplied filesystem path.
- Worker authorizes immutable job scope and resolves source objects.
- Download into job-scoped temp directory.
- Enforce disk, duration, dimensions, codec, process time, memory, and concurrency limits.
- Execute Sharp/FFmpeg.
- Upload output before temp cleanup.
- Generate metadata/thumbnail/poster.
- Create derivative Asset/AssetVersion and lineage.
- Store only asset IDs and storage metadata in Job output.
- Clean temp data in `finally`.

## Required Release 1 media operations

### Images

- metadata;
- resize/crop/rotate/flip;
- compress/format convert;
- thumbnail;
- optional strip metadata based on policy.

### Video

- ffprobe metadata;
- poster/frame extraction;
- trim;
- resize/transcode;
- join compatible inputs;
- normalized join/crossfade only after correct filter implementation and tests;
- export presets.

## FFmpeg container

- Install and pin FFmpeg/ffprobe and required libraries.
- Verify libx264/AAC and required filters/codecs in container smoke test.
- Run non-root and use bounded temporary storage.
- Include font/subtitle dependencies only where required.

## System worker

Implement real handlers for:

- outbox publication and retry/dead letter;
- email/notification delivery;
- invoice PDF generation/storage/email;
- abandoned upload cleanup including objects;
- stuck reservation and job reconciliation;
- storage reconciliation;
- recurring credit grant/subscription lifecycle;
- retention/anonymization/deletion tasks;
- health snapshots and operational alerts.

A handler must not acknowledge a job without completing its side effect or recording a retryable failure.

## Progress and cancellation

- Generation progress is stage-based unless provider reports granular progress.
- FFmpeg progress can be parsed from machine-readable progress output.
- Cancellation writes `cancelRequestedAt`; worker checks before provider call, during polling/streaming, before upload, and before commit.
- Long subprocesses receive termination signal and escalate safely.

## Retry policy

- Validation/permission/unsupported input: no retry.
- Provider 429/5xx/network: bounded exponential retry with jitter.
- Storage transient failure: bounded retry and reconciliation.
- Corrupt provider output: provider attempt failure; never expose corrupt asset.
- DB conflict/idempotent replay: load existing committed result.

## Golden-file tests

Use small deterministic fixtures and assert:

- dimensions, duration, codecs, file signatures;
- output exists in MinIO;
- temp paths are gone;
- derivative lineage exists;
- duplicate message does not duplicate output;
- cancellation leaves no charge and no active partial asset.
