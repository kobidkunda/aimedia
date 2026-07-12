# ADR 0001: Platform Baseline

## Status

Accepted for Stage 1.

## Decision

ISS is a TypeScript monorepo under `applications/*` and `packages/*`. Next.js owns user-facing pages and lightweight APIs. BullMQ workers own all long-running generation, media, invoice, cleanup and recovery work. PostgreSQL and MinIO are authoritative durable stores. Redis is limited to queues, locks, cache, rate limits and ephemeral runtime state.

The plan text references `apps/*`; this repository uses `applications/*` as the approved equivalent and documents that boundary in root and application AGENTS files.

## Consequences

- Applications cannot import from other applications.
- Shared code must move through typed packages.
- Provider keys, payment details, personal data and secrets must never be exposed to browser code or logs.
- Stage gates require tests, logs, failure handling and documentation before checklist completion.
