# Admin Service Status — Design Spec

> **Date:** 2026-07-15
> **Status:** Approved by user 2026-07-15
> **Scope:** New `/admin/status` page, supporting probe module, and menu link.

## 1. Problem

Operations engineers need a single admin surface that reports the live
status of every backing service ISS depends on:

- Core infrastructure: PostgreSQL, Redis, MinIO/S3.
- Application runtime: web API, BullMQ queues and their connected workers.
- AI capabilities: every database-registered provider/model with a
  capability the platform advertises (LLM, text-to-image, image-to-image,
  text-to-video, image-to-video, text-to-audio/TTS, and any other configured
  capability).
- Required capabilities that the platform promises (for example, STT) but
  has no model for must be visible as **Not configured**, not hidden.

Existing admin surfaces (queues, workers, providers, infrastructure)
fragment this information and rely on data returned without real probes.
This spec replaces that gap.

## 2. Goals and non-goals

**Goals**

- One admin page with honest live data, no mock fixtures.
- Probes run in parallel with timeouts so a single slow check cannot
  freeze the page.
- A per-row classification (`Operational`, `Degraded`, `Down`,
  `Disabled`, `Not configured`) with last-checked time and latency.
- Visible gaps: missing STT, missing capabilities, disabled providers.
- Linked from the existing Admin Platform menu.
- Full test coverage, structured logs, failure handling, documentation.

**Non-goals**

- No write/mutation surface.
- No Docker socket access; the web process never talks to
  `/var/run/docker.sock`. Docker services are surfaced through their real
  probes (TCP/HTTP) or omitted.
- No new UI component system; reuse existing `@iss/ui` primitives and the
  existing admin page composition.
- No public `/status` page changes.

## 3. Architecture

### 3.1 New module: `applications/web/src/lib/service-status.ts`

A pure server-only module exposing:

```ts
export type StatusState = 'operational' | 'degraded' | 'down' | 'disabled' | 'not-configured';

export interface StatusRow {
  id: string;
  group: 'infrastructure' | 'runtime' | 'capability';
  label: string;
  detail: string;
  state: StatusState;
  latencyMs?: number;
  message?: string;
  checkedAt: string;
}

export interface ServiceStatusReport {
  generatedAt: string;
  rows: StatusRow[];
  summary: Record<StatusState, number>;
}

export async function collectServiceStatus(): Promise<ServiceStatusReport>;
```

The module runs every probe through `Promise.allSettled`, applies a
per-probe timeout (`PROBE_TIMEOUT_MS = 5000`), classifies each result,
and logs failures through `@iss/observability`.

### 3.2 Probes

Each probe returns `{ ok: boolean; latencyMs: number; message?: string }`.

| Probe id             | Target                                | Source                                  |
|----------------------|---------------------------------------|-----------------------------------------|
| `postgres`           | `SELECT 1` via Prisma                 | `@iss/db`                               |
| `redis`              | `PING` via `ioredis`                  | `packages/queue`                        |
| `object_storage`     | `HeadObject` on `uploads` bucket      | `@iss/storage` `objectExists`           |
| `web_api`            | HTTP `GET /api/health?full=1` self    | Next.js route handler                   |
| `queue:<name>`       | BullMQ `getJobCounts()` per queue     | `packages/queue`                        |
| `workers:<queue>`    | BullMQ `getWorkers()` per queue       | `packages/queue`                        |
| `provider:<id>`      | `ProviderAdapter.health()`            | `@iss/providers` `registry.ts`          |
| `capability:<kind>`  | Aggregated provider probe by capability | derived                                |

When no provider is registered for a required capability (e.g. STT), the
page renders a `Not configured` row instead of hiding it.

### 3.3 New route: `/admin/status`

- Server component, admin-gated via `requireAdminPageUser('/admin/status')`.
- Fetches `collectServiceStatus()`.
- Renders three groups (Infrastructure, Runtime, AI capabilities) with a
  per-row icon, status badge, latency, last-checked time, and message.
- Reuses `<AdminPage>` and the existing admin CSS classes.

### 3.4 New API: `GET /api/admin/status`

- Returns the same `ServiceStatusReport` JSON.
- Admin-only via `requireAdmin()` from `@iss/auth`.
- Used by future client-side auto-refresh and by tests.

### 3.5 Navigation link

`AdminShell` already lists the Platform group. Add a `Status` item that
points to `/admin/status` using the existing `Activity` lucide icon, so
the navigation integrity test (`tests/unit/navigation-manifest.test.ts`)
keeps passing.

## 4. Failure handling and logs

- Each probe is wrapped with a per-probe timeout.
- Probe failures are logged through `logger.warn({ probe, err }, ...)`
  with the probe id, never with credentials.
- The page must render even if every probe fails: it shows a single
  `Down` row per group plus a timestamp.
- Latencies greater than `1000ms` are flagged as `Degraded`.

## 5. Testing

- `tests/unit/service-status.test.ts`: probes mocked; classifications,
  timeouts, partial failures, missing capability.
- `tests/api/admin-status.test.ts`: `/api/admin/status` returns the same
  shape and requires admin auth.
- `tests/unit/pages.test.ts` already imports admin pages; extend it so
  the new page is reachable through the `requireAdminPageUser` mock.

## 6. Documentation

- Add `docs/operations/service-status.md` describing probes and how to
  add new probes.

## 7. Out of scope (future)

- Restricted Docker proxy integration.
- Continuous background probing and historical graphs.
- Per-workspace status scoping.
