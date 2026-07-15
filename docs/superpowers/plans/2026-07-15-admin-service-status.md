# Admin Service Status — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `/admin/status` page that reports live status for infrastructure, application runtime, and every configured AI capability, linked from the Admin Platform menu.

**Architecture:** A new server-only `applications/web/src/lib/service-status.ts` module runs parallel probes through `Promise.allSettled` with a 5000ms per-probe timeout, classifies each row, and returns a `ServiceStatusReport`. A new `applications/web/src/app/(admin)/admin/status/page.tsx` renders the report using existing admin primitives. A new `applications/web/src/app/api/admin/status/route.ts` exposes the same JSON for tests and future client polling. `AdminShell` gets a `Status` link to `/admin/status` so the navigation integrity test stays green.

**Tech Stack:** TypeScript, Next.js App Router, `@iss/ui`, `@iss/db`, `@iss/queue`, `@iss/storage`, `@iss/providers`, `@iss/observability`, `ioredis`, `vitest`.

## Global Constraints

- Node.js 20.11+, pnpm 9.15, Corepack.
- No Docker socket access from web; never mount `/var/run/docker.sock`.
- Reuse `requireAdminPageUser`, `requireAdmin`, `<AdminPage>`, and existing `ui-*` CSS classes.
- Each probe has a 5000ms timeout; partial failures must still render.
- Never log credentials. Structured logs use `logger.warn({ probe, err }, ...)` with the probe id.
- TDD: write the failing test first, watch it fail, implement, watch it pass.
- Each task ends with `git add` + commit so a reviewer can gate independently.

---

### Task 1: Probe classifier helper

**Files:**
- Create: `applications/web/src/lib/service-status.ts`
- Test: `tests/unit/service-status.test.ts`

**Interfaces:**
- Consumes: none.
- Produces: `classifyProbeResult({ ok, latencyMs, message? })` returning `StatusState`; exported `StatusState`, `StatusRow`, `ServiceStatusReport` types.

- [ ] **Step 1: Write failing tests for `classifyProbeResult`** covering ok/fast (Operational), ok/slow (Degraded), down, disabled, missing message, not-configured.

- [ ] **Step 2: Run `corepack pnpm exec vitest run tests/unit/service-status.test.ts` — expect failure** with "classifyProbeResult not defined".

- [ ] **Step 3: Implement `service-status.ts`** exporting `StatusState` union, `StatusRow`, `ServiceStatusReport`, and `classifyProbeResult({ ok, latencyMs, message? })`. Implementation: `!ok` → 'down'; `ok && latencyMs > 1000` → 'degraded'; `ok` → 'operational'; disabled if message === 'disabled'; not-configured if message === 'not-configured'. Also export constant `DEGRADED_THRESHOLD_MS = 1000` and `PROBE_TIMEOUT_MS = 5000`.

- [ ] **Step 4: Re-run vitest, expect green.**

- [ ] **Step 5: Commit:** `git add applications/web/src/lib/service-status.ts tests/unit/service-status.test.ts && git commit -m "feat(admin-status): add probe classifier helper"`.

---

### Task 2: `collectServiceStatus` orchestrator with parallel probes

**Files:**
- Modify: `applications/web/src/lib/service-status.ts`
- Modify: `tests/unit/service-status.test.ts`

**Interfaces:**
- Consumes: existing `getRedisConnection` from `@iss/queue`, `objectExists` from `@iss/storage`, prisma client, `ProviderAdapter.health()`.
- Produces: `collectServiceStatus(): Promise<ServiceStatusReport>` returning rows for `postgres`, `redis`, `object_storage`, `web_api`, `queue:<name>`, `workers:<queue>`, and per-provider + per-capability rows.

- [ ] **Step 1: Write failing test** that mocks `prisma.$queryRaw`, `ioredis.ping`, `objectExists`, and a `ProviderAdapter` health call; assert at minimum one row per probe target and the summary counts.

- [ ] **Step 2: Run vitest, expect failure** with "collectServiceStatus not defined".

- [ ] **Step 3: Implement `collectServiceStatus`**. It must:
  - Run probes through `Promise.allSettled`, never throw.
  - Wrap each probe with a 5000ms timeout using `AbortController` / `setTimeout`.
  - Always include the capability set `text_generation`, `text_to_image`, `image_to_image`, `text_to_video`, `image_to_video`, `text_to_audio`, `speech_to_text` so missing capability is visible as 'not-configured'.
  - For `web_api`, call `GET /api/health?full=1` against the same request origin using `process.env.APP_URL ?? 'http://127.0.0.1:3000'` with the 5s timeout.
  - Use `@iss/observability` `logger.warn` for any probe failure with `{ probe, err, latencyMs }`.

- [ ] **Step 4: Run vitest, expect green.**

- [ ] **Step 5: Commit:** `git add ... && git commit -m "feat(admin-status): collect live probe results"`.

---

### Task 3: `/api/admin/status` route

**Files:**
- Create: `applications/web/src/app/api/admin/status/route.ts`
- Test: `tests/api/admin-status.test.ts`

**Interfaces:**
- Consumes: `requireAdmin` from `@iss/auth`, `collectServiceStatus` from `@/lib/service-status`.
- Produces: `GET` returns `{ report: ServiceStatusReport, ok: boolean }` with status 200/503.

- [ ] **Step 1: Write failing test** asserting: (a) admin user gets the report JSON; (b) non-admin user gets 401/403.

- [ ] **Step 2: Run vitest, expect failure** with route import error.

- [ ] **Step 3: Implement the route.** Admin gate via `requireAdmin(request)`. Response status is 200 when every required probe is operational/degraded, 503 when any is down. JSON body `{ report, ok }`.

- [ ] **Step 4: Run vitest, expect green.**

- [ ] **Step 5: Commit:** `git add ... && git commit -m "feat(admin-status): expose JSON probe endpoint"`.

---

### Task 4: `/admin/status` server page

**Files:**
- Create: `applications/web/src/app/(admin)/admin/status/page.tsx`
- Create: `applications/web/src/app/(admin)/admin/status/StatusClient.tsx`
- Modify: `tests/unit/pages.test.ts`

**Interfaces:**
- Consumes: `requireAdminPageUser`, `AdminPage`, `collectServiceStatus`.
- Produces: A server-rendered page with three grouped tables (Infrastructure, Runtime, AI capabilities) using existing `ui-card`, `ui-badge`, `ui-table` classes.

- [ ] **Step 1: Write failing test** in `tests/unit/pages.test.ts` that imports `applications/web/src/app/(admin)/admin/status/page` and asserts `default` is a function.

- [ ] **Step 2: Run vitest, expect failure.**

- [ ] **Step 3: Implement `page.tsx`** as a server component calling `requireAdminPageUser('/admin/status')` then `collectServiceStatus()`. Render three cards with tables; use the `Badge` tone mapping (good=Operational, warn=Degraded/Not configured, bad=Down, neutral=Disabled).

- [ ] **Step 4: Implement `StatusClient.tsx`** (client component) that polls the JSON endpoint every 15s for live updates and refreshes rows. Render the same tables and badges client-side.

- [ ] **Step 5: Run vitest, expect green.**

- [ ] **Step 6: Commit:** `git add ... && git commit -m "feat(admin-status): render /admin/status page"`.

---

### Task 5: Link in `AdminShell`

**Files:**
- Modify: `applications/web/src/components/shells/AdminShell.tsx`

- [ ] **Step 1: Add the icon import** for `Activity` from `lucide-react` and a new item `{ label: 'Status', href: '/admin/status', icon: Activity }` to the Platform group.

- [ ] **Step 2: Run `tests/unit/navigation-manifest.test.ts`** to confirm the new route resolves.

- [ ] **Step 3: Commit:** `git add ... && git commit -m "feat(admin-status): link Service status in admin menu"`.

---

### Task 6: Documentation

**Files:**
- Create: `docs/operations/service-status.md`

- [ ] **Step 1: Document** probes, classification rules, how to add new probes, and the future Docker proxy extension note.

- [ ] **Step 2: Commit:** `git add docs/operations/service-status.md && git commit -m "docs: describe service-status probes and operations"`.

---

### Task 7: Final validation

- [ ] **Step 1: Run `corepack pnpm lint && corepack pnpm typecheck && corepack pnpm test && corepack pnpm build`** and capture exit codes.

- [ ] **Step 2: Update graph:** `graphify update .`

- [ ] **Step 3: Final commit** if graph output is regenerated: `git add graphify-out && git commit -m "chore(graph): refresh knowledge graph"`.

## Self-review

- Spec §3.1 → Task 1 + Task 2.
- Spec §3.2 probes → Task 2.
- Spec §3.3 page → Task 4.
- Spec §3.4 API → Task 3.
- Spec §3.5 menu → Task 5.
- Spec §4 failure/logs → Task 2.
- Spec §5 testing → Task 1, 2, 3, 4.
- Spec §6 docs → Task 6.
