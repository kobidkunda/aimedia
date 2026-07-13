# AI Media Platform — Executable Production Implementation Plan

This document converts the gap audit into an execution sequence. AI outputs remain mocked; platform behavior is real.

## Working rules

1. No new visible feature may be merged without API, authorization, persistence, error states, tests, and analytics/audit requirements.
2. No route is “complete” because it renders. Completion requires its release-gate tests.
3. Every job must end in exactly one terminal state and one correct financial outcome.
4. Every active asset must map to a real object in MinIO.
5. Every user query/action must be scoped to an authorized user/workspace/project.
6. Unfinished features stay hidden by server-side feature flags.
7. AI fixtures must pass through the same queue, ingestion, asset, billing, and notification flow as a future real provider.

## Milestone 1 — Establish a passing baseline

- Pin Node/pnpm versions and commit/use lockfile.
- Run `pnpm install --frozen-lockfile` in CI.
- Record baseline output of lint, boundaries, typecheck, unit/integration tests, Prisma validation/migration, build, and container build.
- Convert every baseline failure into a tracked blocking task.
- Add CI required checks and prohibit merge when red.
- Create production feature manifest and flags.
- Hide every route/control not included in Release 1.

**Deliverable:** green baseline or an explicit zero-ambiguity failure ledger.

## Milestone 2 — Secure configuration and administration

- Remove normal-user OpenAI/provider settings.
- Lock all provider/model APIs to admin capabilities.
- Replace public provider inventory with safe model catalog.
- Add Zod schemas and common API error envelope.
- Add production config assertions for secrets, secure cookies, origins, URLs.
- Add provider URL allowlist and SSRF protection.
- Fix admin metric interpolation.
- Replace arbitrary status writes with services/state machines.

**Deliverable:** no customer can mutate global provider configuration or invalid state.

## Milestone 3 — Correct billing and idempotency

- Migrate to `CreditAccount` + `CreditReservation` state machine or advisory-locked equivalent.
- Store immutable billing account on job.
- Create reservation in same transaction as job/outbox.
- Settle reservation without second debit.
- Release active reservation only once.
- Add unique job idempotency.
- Add concurrency/property tests.
- Add reconciliation job for stuck reservations.

**Deliverable:** financial gates pass under retries and concurrency.

## Milestone 4 — Complete account/workspace/project lifecycle

- Complete email verification/reset/logout/session flows.
- Persist onboarding.
- Implement workspace CRUD, active switch, invitations, members/roles.
- Implement project full lifecycle and authorized detail.
- Scope all dashboard data helpers consistently.
- Enforce plan seats/project limits.

**Deliverable:** a user can manage account, workspace, membership, and projects end-to-end.

## Milestone 5 — Complete uploads and assets

- Implement signed upload init/complete.
- Verify actual object, MIME, size, checksum.
- Process metadata and thumbnail in worker.
- Promote from quarantine to permanent bucket.
- Implement asset detail, preview/download, rename, folders/tags, search, versions, delete/restore.
- Implement quota and storage reconciliation.

**Deliverable:** browser-uploaded asset persists and is fully manageable.

## Milestone 6 — Complete mock AI service

- Add Dockerfile/compose/health.
- Support launch capabilities and deterministic fixtures.
- Support injected delay/failure/malformed response in test.
- Add shared provider contract tests.
- Load models/cost from DB catalog.

**Deliverable:** mock provider accurately exercises platform success/failure handling.

## Milestone 7 — Complete jobs and generated output ingestion

- Add actor/workspace/operation/progress/deadline/provider-request fields.
- Add JobAttempt records and events.
- Implement cancel/retry/timeout/dead-letter.
- Stream result to MinIO, validate, thumbnail, create asset/version/lineage.
- Settle only after durable commit.
- Notify user and update activity.

**Deliverable:** every successful mock result becomes a durable asset.

## Milestone 8 — Complete image generation and removal

- Build image generation route and parameters.
- Build background removal route and compare UI.
- Build visible-watermark removal route, attestation, optional mask, compare UI.
- Add derived-asset lineage and exact credit handling.
- Add browser tests.

**Deliverable:** the three primary user operations are fully production-functional apart from AI quality.

## Milestone 9 — Complete real local tools

- Install FFmpeg and native dependencies.
- Use asset IDs/storage, not local paths.
- Upload output before temp cleanup.
- Implement selected image/video tools with progress and limits.
- Persist outputs as derived assets.

**Deliverable:** all visible tools work in deployed containers.

## Milestone 10 — Complete billing UX, notifications, support, and admin

- Add mock checkout, plans, subscriptions, top-ups, invoice PDF/download.
- Add notification center/preferences.
- Add support thread/attachments/status.
- Complete templates/brand kits in launch scope.
- Complete admin job/provider/user/workspace/billing/support operations.

**Deliverable:** user and operator can run the product without manual database intervention.

## Milestone 11 — Release hardening

- Health/readiness, metrics, alerts, structured logs, tracing IDs.
- Backups and restore drill.
- Browser, accessibility, security, load, resilience tests.
- Staging deploy/rollback drill.
- Release checklist and runbooks.

**Deliverable:** approved production image and proven rollback/restore.
