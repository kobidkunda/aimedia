# AI Media Platform — Final Gap Audit

## Reconciliation notes

This final audit incorporates both the static repository review and the newly uploaded broad 10-stage plan. The following corrections are mandatory:

- The actual monorepo uses `applications/`, not `apps/`.
- Do not create duplicate `Project`, `Asset`, `Workspace`, `Template`, `BrandKit`, `CreditLedger`, `SupportTicket`, `Notification`, or related Prisma models; they already exist. Extend and migrate the current schema.
- The browser must call the platform job API, not `/api/mock/*` or a provider directly. This preserves authorization, moderation, idempotency, credits, queueing, audit, and result ingestion.
- A mock provider URL is not a finished asset. Every successful output must be streamed, validated, stored in MinIO, versioned, thumbnailed/posterized, and linked to its job and source lineage.
- A watermark-removal feature that simply returns the original or paints a patch is not complete. Release 1 uses a deterministic mock AI fixture but must still implement attestation, mask/region data, jobs, credits, storage, comparison, retry, abuse controls, and audit.
- Editor, audio, product-ad, publishing, campaign, characters, voices, API keys, and advanced collaboration are later releases unless their complete gates are independently passed.
- Mock payment is allowed for development/demo, but financial ledger, invoice, entitlement, and lifecycle logic must still be real and transactionally correct.
- Existing “completed” planning checklists are not evidence; source behavior and automated acceptance tests are the evidence.

**Repository audited:** `aimedia-codex-execute-iss-plan`  
**Audit method:** static source, schema, route, worker, infrastructure, and test review  
**Target:** production-ready application in which **AI provider calls remain mocked**, while authentication, projects, uploads, storage, queues, asset management, credits, collaboration, administration, and all user-facing actions operate for real.

---

## 1. Executive verdict

The repository is a **well-structured scaffold**, not a completed production application. Its own root README describes it as an “ISS Platform Scaffold” and an “infrastructure-only” implementation boundary. The codebase contains useful foundations—Next.js, Better Auth, PostgreSQL/Prisma, Redis/BullMQ, MinIO, provider adapters, generation/media/system workers, billing ledger primitives, authorization primitives, and tests—but many database models and design documents are not connected to usable product flows.

### Measured implementation gap

| Area | Found in implementation | Found in planning documents | Assessment |
|---|---:|---:|---|
| Next.js pages | 37 total | User page document names ~298 routes; admin document names ~226 routes | Large scope-to-code mismatch |
| Dashboard pages | 11 | Hundreds of intended user routes | Core shell only |
| Admin pages | 8 | Hundreds of intended admin routes | Basic console only |
| API route files | 21 | Much broader intended domain | Many models have no API |
| AI mock service | Text, one image fixture, one video fixture | Image/video/edit/removal platform | Too narrow |
| Persistent generated assets | Not implemented | Required | Launch blocker |
| Upload completion pipeline | Not implemented | Required | Launch blocker |
| Removal workflow | Not implemented | Required | Launch blocker |
| Browser E2E tests | None found | Required for production | Launch blocker |

**Production readiness conclusion:** do not launch this repository in its current form. The first release should deliberately expose only features that are end-to-end complete. Any unfinished route, button, model, plan, integration, or collaboration feature must remain hidden behind a feature flag until its release gate passes.

---

## 2. Exact meaning of “production with mock AI only”

The following boundary should be enforced.

### Mocked

Only operations whose result normally comes from an AI provider:

- text generation;
- text-to-image generation;
- image-to-image generation;
- text-to-video and image-to-video generation;
- background removal;
- visible watermark removal;
- inpainting/object removal;
- AI upscale/enhancement;
- smart video join or other AI-assisted transformations.

The mock provider must still behave like a real remote provider: authenticate, validate input, return deterministic results, support queued/running/succeeded/failed states, support latency and injected failures, expose health, and return downloadable fixture media.

### Real and production-grade

Everything else:

- registration, login, logout, reset password, verification, session revocation;
- onboarding and user preferences;
- workspaces, memberships, permissions, and invitations;
- project CRUD, archive, trash, restore, and permanent delete;
- direct-to-MinIO upload, verification, malware/quarantine status, thumbnails, download, versioning, rename, tag, folder, search, and delete;
- job creation, idempotency, queue processing, retries, cancellation, progress, refunds, audit events, and recovery;
- importing mock provider output into MinIO and creating durable assets;
- credits, reservations, settlement, refunds, subscriptions, mock checkout, invoices, and entitlement enforcement;
- local non-AI media operations through Sharp/FFmpeg;
- notifications, support threads, activity, audit logs, and administration;
- observability, backups, health checks, rate limiting, security headers, CI, browser tests, and deployment.

---

## 3. Critical launch blockers

### P0-01 — Credits are charged twice on successful generation

**Evidence:** `applications/worker-generation/src/index.ts` calls `reserveSpend(...)`, then calls `settleReservation(...)`. `packages/billing/src/index.ts` implements both as debits: reservation uses `RESERVATION`; settlement uses `SPEND`.

**Impact:** a successful job can charge twice. A user with exactly enough credits can be debited to zero at reservation, complete the provider call, fail settlement for insufficient credits, receive a release, and see a failed job even though provider work completed.

**Fix:** use the existing `CreditReservation` model as a state machine. Reservation reduces available balance once. Settlement converts the reservation to spent without a second balance debit. Release refunds only an active reservation. Make all three operations idempotent and transactionally locked.

### P0-02 — Ledger balance is unsafe under concurrency

**Evidence:** `currentBalance()` reads the latest ledger row; concurrent debit transactions do not lock a user/account row.

**Impact:** concurrent jobs can both observe the same balance and overspend or create inconsistent `balanceAfter` values.

**Fix:** introduce `CreditAccount` with `balance`, `reserved`, and `version`, or acquire a PostgreSQL advisory lock keyed by billing account inside every ledger transaction. Add a unique idempotency constraint and concurrency tests with a real PostgreSQL database.

### P0-03 — Generated outputs are not persisted

**Evidence:** generation worker saves provider URLs into `Job.output` only. It does not fetch the output, verify MIME/size/checksum, upload it to MinIO, create `Asset`/`AssetVersion`, generate a thumbnail, or attach the asset to the job.

**Impact:** mock URLs can disappear; the asset library remains empty; users cannot reliably download, organize, or reuse results.

**Fix:** add a result-ingestion service that streams provider output to quarantine/generated storage, validates it, calculates checksum and metadata, promotes it, creates an asset/version, generates a thumbnail, and links `Job.assetId`.

### P0-04 — Upload API creates metadata but no upload

**Evidence:** `POST /api/assets` creates an `Asset` with `uploadStatus: pending` and returns only a storage key. `@iss/storage.signedUploadUrl()` exists but is unused. No completion/finalization API was found.

**Impact:** UI cannot upload file bytes safely; DB can contain assets for objects that do not exist.

**Fix:** implement upload-init, direct PUT, upload-complete, HEAD verification, scanning/quarantine, metadata extraction, asset promotion, and abandoned-upload cleanup.

### P0-05 — Removal features do not exist

**Evidence:** provider capability types mention `remove_visible_watermark` and `background_remove`, but the mock server exposes only chat and image-generation endpoints. There is no user page, upload workflow, removal API, job operation, comparison UI, result persistence, or tests.

**Fix:** implement dedicated background-removal and visible-watermark-removal flows, including source upload/selection, rights attestation for watermark removal, mask/region input where applicable, deterministic mock outputs, before/after preview, job events, durable result assets, and credit handling.

### P0-06 — Any signed-in user can edit the global AI provider

**Evidence:** `/api/settings/openai` requires only a normal authenticated user and updates provider ID `mock-openai-provider-id`, including base URL, credential, and enabled state.

**Impact:** any customer can redirect server-side requests, disable the provider, overwrite credentials, or attempt SSRF.

**Fix:** remove provider configuration from user settings. Restrict provider management to an explicit admin capability. Validate base URLs against an allowlist/private-network policy. Never return provider topology to customers.

### P0-07 — Provider inventory is publicly exposed

**Evidence:** `GET /api/providers` has no authentication and returns provider names, kinds, enabled state, and base URLs.

**Fix:** make provider administration admin-only. Create a separate authenticated user model-catalog endpoint returning only safe model/capability/cost/display data.

### P0-08 — Workspace selector and many shell controls are decorative

The workspace selector does not change application context. Global search, notifications, sidebar collapse, fixed plan display, and multiple CTA buttons have no connected action. A production user panel cannot include dead controls.

**Fix:** establish a server-authoritative active workspace, persist it, scope all queries and commands to it, and connect or hide every shell action.

### P0-09 — Project detail route has no authorization or project query

`/projects/[projectId]` displays the supplied ID and a placeholder instead of loading an authorized project. It provides no assets, jobs, settings, activity, archive, restore, or delete flow.

**Fix:** load via `authorizeProjectAccess`, return 404/403 correctly, and implement the complete project workspace.

### P0-10 — Media worker output is deleted after success

`worker-media` creates default output inside `withTempDir`. `withTempDir` deletes the directory before the job output is later used. The recorded `outputPath` therefore points to a deleted file. The worker accepts local paths instead of storage objects and never uploads output to MinIO.

**Fix:** download source object to temp, process it, upload output before cleanup, create a derived asset, and record only storage-backed IDs/keys—not local paths.

### P0-11 — Media image operations are imported but not wired

The worker imports thumbnail/image helpers but its switch only executes probe/trim/export/transcode. No API or UI creates media jobs. The tools page contains calculations rather than actual media processing.

**Fix:** add typed operation schemas, APIs, queue publication, worker handlers, storage integration, progress, cancellation, and user interfaces.

### P0-12 — Media container lacks FFmpeg

`applications/worker-media/Dockerfile` uses `node:22-alpine` and does not install FFmpeg, while `@iss/media` executes `ffmpeg`/`ffprobe`.

**Fix:** install pinned FFmpeg packages or use a maintained media image; verify codecs, fonts, libvips/Sharp, non-root runtime, and runtime smoke tests.

### P0-13 — Idempotency is not enforced at the schema level

The job schema has `idempotencyKey`, but job creation stores the value in JSON input and queries JSON. There is no unique scoped constraint.

**Fix:** write the schema field and add a unique constraint such as `(projectId, idempotencyKey)` when not null, or use a dedicated request table. Return the original result for retries.

### P0-14 — Job state can be overridden arbitrarily

Admin job update casts any string to a Prisma enum and does not enforce valid state transitions, queue cancellation, refund rules, or worker coordination.

**Fix:** centralize a job state machine. Expose explicit actions: cancel, retry, mark failed after investigation. Every transition must be validated, audited, idempotent, and consistent with BullMQ and credit reservation state.

### P0-15 — Application compose is incomplete

`compose.app.yaml` omits the mock provider and app-level health checks/restart policies/migration service. The mock provider has no Dockerfile. Base MinIO initialization omits the assets bucket even though storage configuration defines it.

**Fix:** add mock provider, migration, web, workers, health checks, conditional dependencies, restart policies, resource limits, and all required buckets.

### P0-16 — Production secrets/defaults are unsafe

`ENCRYPTION_KEY_BASE64` has a known placeholder; auth secret is not represented in production example; secure cookies default off; provider setting code falls back to a fixed encryption key; CORS/trusted-origin behavior is too broad for production.

**Fix:** fail startup in production for missing/placeholder secrets, enable secure cookies, enforce exact trusted origins, remove fixed encryption fallback, and add secret rotation/runbook support.

### P0-17 — No browser-level release proof

The repository has unit/integration tests but no Playwright/Cypress browser tests for signup → project → upload → generation/removal → asset → download, nor accessibility, responsive, or visual regression coverage.

**Fix:** implement a real PostgreSQL/Redis/MinIO test stack and browser acceptance suite as a mandatory release gate.

---

## 4. Domain-by-domain gap matrix

## 4.1 Authentication, account, and onboarding

### Present

- Better Auth with email/password.
- Prisma adapter and Redis secondary storage.
- Sign-in/sign-up forms and public reset/verification pages.
- Basic profile name update.

### Missing or incomplete

- End-to-end proof that forgot/reset routes send and consume tokens.
- Email verification delivery/resend and post-verification routing.
- Onboarding persistence; current onboarding form only links to dashboard.
- Real logout/session invalidation rather than cookie deletion shortcuts.
- Session/device list and revoke action.
- Change password, change email with reverification, delete account, export data.
- Suspended/banned user enforcement on all page loads and active sessions.
- Invitation acceptance flow.
- Optional 2FA/passkeys/recovery codes if included in launch scope.
- Admin user creation creates a DB user without credentials or invitation, producing an unusable account.
- Production mail configuration and templates.

### Required result

Every account action must result in a durable DB change, appropriate email, audit event, success/error UI, and test. Pages that are not implemented must not be linked.

## 4.2 Workspace, roles, and collaboration

### Present

- Workspace and member schema.
- Capability/role authorization primitives.
- Workspace memberships queried in parts of the shell/API.

### Missing or incomplete

- Active-workspace switch has no effect.
- No workspace create/update/delete/settings routes.
- No member list, invite, resend, revoke, role change, ownership transfer.
- No invite acceptance UI.
- Query scoping is inconsistent: some APIs include workspace projects while dashboard data helpers are owner-centric.
- No seat-limit enforcement.
- No workspace billing-account decision.
- Collections, comments, review links, and project passes exist in schema but have no usable flows.

### Required result

Choose a single billing and ownership rule: personal account or workspace account. Every read/write must resolve active workspace and capability server-side. Workspace changes must invalidate authorization cache and be audited.

## 4.3 Projects

### Present

- List and create.
- Workspace-aware authorization helper in some endpoints.

### Missing or incomplete

- Rename, description, cover, brand kit, template selection.
- Archive/unarchive, trash/restore, permanent delete with object cleanup.
- Detail dashboard, assets, jobs, activity, members/review links.
- Pagination, sort, filter, search, bulk actions.
- Entitlement enforcement for maximum projects.
- Duplicate project and move/copy assets.
- Correct unauthorized/not-found behavior on project detail.

## 4.4 Uploads, assets, and storage

### Present

- Asset, version, upload-session, folder, tag, and metadata schemas.
- S3/MinIO helper functions.
- Asset list page.

### Missing or incomplete

- Real upload bytes and completion verification.
- UploadSession lifecycle and asset promotion.
- MIME sniffing versus trusting client MIME.
- Checksum verification and duplicate handling.
- Malware/safety scanning strategy.
- Metadata extraction and thumbnail generation.
- Preview and signed download.
- Asset detail page.
- Rename, folders, tags, search, pagination, selection, bulk move/delete/download.
- Soft delete/restore/permanent delete and object deletion.
- Version creation, comparison, rollback.
- Quota/storage usage enforcement.
- Generated-output ingestion.
- Storage reconciliation that checks/deletes real objects.

## 4.5 Generation and mock provider

### Present

- Provider/model schema and adapter abstraction.
- Generation queue/outbox.
- Mock OpenAI-compatible text/image/video fixture responses.
- Basic create page and job polling.

### Missing or incomplete

- UI model list is hardcoded and can diverge from DB.
- No operation-specific forms/parameters.
- No input asset picker/upload.
- No preflight credit/model entitlement check.
- No unique job idempotency.
- No JobAttempt rows, meaningful attempt count, progress, ETA, cancel, retry, or provider request ID.
- No durable output ingestion.
- No result gallery/detail/download/reuse/edit action.
- No provider failover/priority/concurrency control.
- Provider spend accounting has correctness risks and requires tests.
- Mock service cannot simulate pending/failed/timeout/rate-limit/malformed responses.
- Mock service is not part of deploy compose.
- No signed/internal access policy for fixture files.

## 4.6 Image generation—required complete flow

1. User opens Create → Image.
2. User selects project and safe model from DB catalog.
3. User enters prompt, negative prompt, aspect ratio, count, seed, style, output format.
4. UI displays exact credit estimate and available balance.
5. API validates entitlement, parameters, moderation, and idempotency.
6. Credit reservation and job/outbox are created atomically.
7. Worker records attempt and calls mock provider.
8. Result is fetched and validated.
9. Original result and thumbnail are uploaded to MinIO.
10. Asset, version, lineage, metadata, and job linkage are written atomically.
11. Reservation is settled once.
12. Notification and activity event are created.
13. UI updates to result card with preview, download, add to folder, rename, generate variation, and use as input.
14. Failure/cancellation releases active reservation exactly once.

## 4.7 Background and visible-watermark removal—required complete flow

### Background removal

- Upload or select one image.
- Show source preview and input validation.
- Optional edge/refinement controls.
- Queue `background_remove` capability to mock provider.
- Return a deterministic transparent PNG fixture.
- Save as derived asset with parent lineage.
- Before/after slider, transparent checkerboard, download PNG/WebP.

### Visible-watermark removal

- Upload/select image.
- Require confirmation that the user owns the content or has permission to modify it.
- Offer auto-detect mock operation and optional rectangle/mask input.
- Store attestation and operation audit metadata.
- Queue `remove_visible_watermark` capability.
- Return deterministic cleaned fixture.
- Save as derived asset with parent lineage and operation metadata.
- Before/after comparison, download, retry with adjusted mask.
- Apply abuse controls, rate limits, moderation/reporting hooks, and admin audit visibility.

## 4.8 Local tools and media finishing

### Tools that can be real without AI

- image resize, crop, rotate, flip, compress, convert, thumbnail;
- video probe, trim, resize, transcode, frame extraction, join, crossfade, subtitle burn-in, overlay;
- export presets for square/reels/shorts/landscape/WhatsApp/e-commerce;
- audio extract/normalize if included.

### Required worker correction

Jobs must contain asset IDs/storage keys, never trusted arbitrary filesystem paths. Worker downloads to a scoped temporary directory, processes with resource/time limits, uploads output, creates a derived asset, and only then deletes temporary files. Capture FFmpeg stderr safely and map errors to user-safe codes.

## 4.9 Credits, plans, subscriptions, and invoices

### Present

- Ledger model and primitive credit/debit functions.
- Plan/subscription/invoice/payment schemas.
- Payment webhook verification.
- Read-only billing UI.

### Missing or incomplete

- Correct reservation state machine and concurrency safety.
- Billing-account choice for workspace jobs.
- Plan catalog and entitlement enforcement throughout product.
- Checkout/order creation.
- Mock checkout for launch where external payment is intentionally mocked/disabled.
- Subscription start/change/cancel/renew flow.
- Top-up packages, coupon application, payment history.
- Invoice PDF creation/storage/download/email despite invoice package availability.
- Tax/company billing profile.
- Refund/admin adjustment safeguards.
- Usage breakdown by project/job/model.
- Invoice number serialization.
- Target-user validation when a workspace member creates an invoice.

## 4.10 Notifications, support, and activity

### Present

- Notification and support schema.
- Basic support ticket create/list.

### Missing or incomplete

- Notification dropdown/page, unread count from DB, mark read/all read, preferences.
- Events for job success/failure, credit low, invoice, invite, support reply.
- Support ticket detail and message thread.
- Attachments, close/reopen, status/priority transitions, assignment, SLA.
- User-visible activity timeline for projects/jobs/assets.
- System worker currently acknowledges some notification/invoice tasks without doing the work.

## 4.11 Templates and brand kits

### Present

- Models and basic brand-kit list/create.
- Templates page placeholder.

### Missing or incomplete

- Template query/detail/apply/preview/favorite/category/search.
- Brand kit update/delete, logo upload, fonts, rules, products, default kit.
- Workspace scoping and permissions.
- Applying kit/template parameters to a generation job.

## 4.12 Admin panel

### Present

- Overview, users, providers, models, pricing view, jobs/live, moderation, audit log.

### Missing or incomplete

- Dashboard interpolation bug displays literal `${...}` values.
- Safe user invitation/create, detail, ban/unban, session revoke, account deletion/anonymization.
- Provider health test, allowlisted base URL, credential rotation, circuit reset, concurrency/spend controls.
- Model capability/pricing/config validation, ordering, availability rules.
- Job detail/events/attempts/output, cancel/retry with state-machine rules.
- Credit adjustment approval/reason/evidence and dual-control option.
- Complete plan/product/coupon/invoice/payment/refund management.
- Support queue and replies.
- Workspace/member management.
- Feature flags, CMS/blog/FAQ/changelog/announcement models are unused.
- Storage/queue/worker/backup health.
- Audit export and retention.

## 4.13 Public site

The contact form and many marketing CTAs are visual only. Product copy still uses unrelated “Lunexa” customer/revenue dashboard content rather than an AI media product. Blog schema exists but public blog is not connected to managed posts.

Required: real contact submission with spam protection, correct AI media positioning, legal pages, pricing tied to DB plan catalog or a controlled static source, SEO metadata/schema/sitemap/robots, and functioning CTA destinations.

## 4.14 Security and privacy

- Eliminate customer access to provider secrets/config.
- Validate provider URLs to prevent SSRF and block metadata/private networks unless explicitly allowed.
- Require exact origins and secure cookies in production.
- Fail startup on default/missing secrets.
- Enforce content-length and streaming limits.
- Sniff MIME and strip dangerous metadata where appropriate.
- Validate all API bodies with Zod; remove `as any` enum/status casts.
- Add CSRF review for state-changing form endpoints.
- Add per-user/per-IP operation rate limits and queue limits.
- Add security headers/CSP and safe media origins.
- Define data retention, account deletion, logs/PII redaction, and backup encryption.
- Ensure banned users and revoked memberships are enforced in sessions, pages, APIs, and workers.
- Add rights attestation and abuse monitoring for watermark removal.

## 4.15 Deployment and operations

- Add mock provider Dockerfile/service.
- Add migration/seed job; do not auto-create users during module import.
- Add health/readiness endpoints for DB, Redis, storage, queues, and provider.
- Add health checks and restart policies for all app services.
- Add non-root users, read-only filesystem where feasible, pinned dependencies/images, and lockfile-based reproducible installs.
- Install FFmpeg and required native libraries in media worker.
- Add structured correlation IDs and job IDs across API/queue/worker logs.
- Add metrics for queue depth/latency, job outcomes, provider latency, reservations, storage, and HTTP errors.
- Add alerts and incident runbooks.
- Add PostgreSQL/MinIO backup and restore drills.
- Make cleanup delete actual temporary/quarantined objects, not only DB rows.
- Replace seven-day running-job timeout with operation-specific deadlines and heartbeats.

---

## 5. Production user panel scope

A route should be considered complete only when all buttons, empty states, permissions, mobile states, error states, analytics events, and backend behavior work. Do not count placeholder pages as features.

| Route | Required capabilities | Launch gate |
|---|---|---|
| `/dashboard` | Real active workspace, balance/plan/usage, recent projects/jobs/assets, actionable notifications | All data scoped and actions linked |
| `/create/image` | Full image generation flow | Durable result asset and correct credit settlement |
| `/create/background-remove` | Select/upload source, mock removal, compare/download | Derived transparent asset |
| `/create/watermark-remove` | Rights attestation, select/mask, mock removal, compare/download | Derived asset and audit evidence |
| `/create/video` | Mock video generation | Durable video asset, poster/metadata |
| `/projects` | CRUD, search, sort, archive/trash/restore | Entitlements and authorization enforced |
| `/projects/[id]` | Overview, assets, jobs, activity, settings | No placeholder data |
| `/assets` | Grid/list, search, filters, folders/tags, selection | Pagination and authorized signed previews |
| `/assets/[id]` | Preview, metadata, lineage, versions, download, rename/delete | Real storage object and audit trail |
| `/tools` | Real local image/video tools | Storage-backed source/output |
| `/templates` | Browse/apply templates | Data-backed, no static empty placeholder |
| `/brand-kits` | Full CRUD and media upload | Workspace-aware |
| `/notifications` | List/read/preferences | Bell count matches DB |
| `/billing` | Plan, balance, usage, ledger, mock checkout, invoices/download | Reservation invariants proven |
| `/settings/profile` | Name/avatar/email lifecycle | Reauth for sensitive changes |
| `/settings/security` | Password, sessions, revoke, optional 2FA | Server-side session invalidation |
| `/settings/preferences` | Defaults and notification settings | Persisted and applied |
| `/settings/workspace` | Workspace/member/invite management | Capability and seat checks |
| `/help` and `/help/tickets/[id]` | Ticket creation and full thread | Notifications and status transitions |

### Features to hide until separately complete

Editor/timeline, advanced collaboration, review links, API keys, affiliate/referral, campaigns, public galleries, CMS/blog administration, characters/voices/products, and hundreds of routes listed in planning documents should not appear in the production navigation until their own APIs, authorization, storage, tests, and release gates are complete.

---

## 6. Target API surface for Release 1

### Account

- `POST /api/account/onboarding`
- `GET/PUT /api/account/profile`
- `POST /api/account/change-password`
- `GET/DELETE /api/account/sessions`
- `POST /api/account/logout`
- `DELETE /api/account`

### Workspaces

- `GET/POST /api/workspaces`
- `GET/PATCH/DELETE /api/workspaces/:id`
- `POST /api/workspaces/:id/activate`
- `GET/POST /api/workspaces/:id/invitations`
- `POST /api/invitations/:token/accept`
- `GET/PATCH/DELETE /api/workspaces/:id/members/:memberId`

### Projects

- `GET/POST /api/projects`
- `GET/PATCH/DELETE /api/projects/:id`
- `POST /api/projects/:id/archive`
- `POST /api/projects/:id/restore`
- `POST /api/projects/:id/trash`
- `DELETE /api/projects/:id/permanent`
- `GET /api/projects/:id/activity`

### Uploads/assets

- `POST /api/uploads/init`
- direct signed PUT to MinIO
- `POST /api/uploads/:id/complete`
- `GET /api/uploads/:id`
- `GET /api/assets`
- `GET/PATCH/DELETE /api/assets/:id`
- `POST /api/assets/:id/restore`
- `GET /api/assets/:id/download`
- `GET /api/assets/:id/versions`
- `POST /api/assets/:id/versions/:version/restore`
- folder/tag/bulk endpoints as required by UI

### Models/jobs

- `GET /api/catalog/models?capability=...`
- `POST /api/jobs`
- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/jobs/:id/cancel`
- `POST /api/jobs/:id/retry`
- `GET /api/jobs/:id/events`

### Billing

- `GET /api/billing/summary`
- `GET /api/billing/usage`
- `GET /api/billing/ledger`
- `GET /api/billing/plans`
- `POST /api/billing/mock-checkout`
- `GET /api/billing/invoices`
- `GET /api/billing/invoices/:id/download`

### Notifications/support

- `GET/PATCH /api/notifications`
- `POST /api/notifications/read-all`
- `GET/POST /api/support/tickets`
- `GET/PATCH /api/support/tickets/:id`
- `GET/POST /api/support/tickets/:id/messages`

All endpoints must use shared Zod schemas, unified error envelopes, correlation IDs, server-side authorization, pagination limits, audit events for sensitive actions, and integration tests.

---

## 7. Data-model corrections

### Job

Add or enforce:

- `actorId` — actual initiator;
- `workspaceId`/`billingAccountId` — immutable charge owner at creation;
- `operation` or typed capability;
- `progress` and current stage;
- `cancelRequestedAt`;
- `providerRequestId`;
- schema-level idempotency uniqueness;
- `inputAssetId`/join table for all source assets;
- relation to one or many output assets;
- operation-specific timeout/deadline;
- error code separate from safe display message.

### Credit account/reservation

Use a durable billing account and reservation state:

- account: available balance, reserved amount, version;
- reservation: `PENDING | SETTLED | RELEASED | EXPIRED`;
- unique reservation per job;
- original amount and billing account;
- settlement/release timestamps;
- ledger links for reserve/settle/release;
- database constraints preventing both settled and released.

### Asset/upload

- Explicit upload lifecycle enum separate from general asset status.
- Source/origin and operation metadata.
- Display name/original filename.
- Bucket or storage class recorded unambiguously.
- Thumbnail/poster relation or keys.
- Output lineage and job relation supporting multiple results.
- Unique storage object rules and deletion state.

### Workspace/account

- Persist active workspace per user/session or require explicit workspace slug/id in route.
- Decide and model workspace billing account.
- Invitation token hash, expiry, status, inviter, role.
- Seat enforcement and ownership transfer invariants.

---

## 8. Implementation stages

## Stage 0 — Freeze the release contract

### Objective

Prevent further breadth from increasing incompleteness.

### Tasks

- Create a Release 1 feature manifest containing every visible route, nav item, button, API, queue operation, and admin action.
- Mark each feature `hidden`, `internal`, `beta`, or `released` through server-side feature flags.
- Remove unrelated “Lunexa” product copy and placeholder metrics.
- Hide all unimplemented routes from navigation, sitemap, search, and CTAs.
- Decide personal versus workspace billing ownership.
- Decide launch operations: image generation, background removal, watermark removal, video generation, and selected real local tools.
- Define supported files, maximum sizes, operation timeouts, retention, and credit cost.
- Create an acceptance-test ID for every manifest item.

### Exit criteria

There is one signed-off matrix in which every exposed action has an owner, API, storage behavior, permission, test, and definition of done.

## Stage 1 — Repair security and financial correctness

### Tasks

- Remove `/api/settings/openai` from user settings and user navigation.
- Restrict provider/model configuration to admin capabilities.
- Protect or replace public `/api/providers`.
- Add strict Zod validation to all admin and user APIs.
- Replace all enum `as any` writes with parsed enum values.
- Implement allowed job transition service.
- Implement billing-account lock and reservation state machine.
- Replace reserve→second debit behavior with reserve→settle conversion.
- Make release and settlement idempotent.
- Add schema constraints and migration.
- Add real concurrent debit/reservation tests.
- Require production auth/encryption/internal secrets and secure cookies at startup.
- Validate provider base URLs and block SSRF targets.
- Ensure banned users and revoked workspace members are rejected everywhere.

### Exit criteria

Financial invariants pass under concurrency; customers cannot configure providers; invalid status transitions fail safely; production startup fails on insecure configuration.

## Stage 2 — Complete auth, onboarding, and account lifecycle

### Tasks

- Verify Better Auth reset and verification features are configured; implement missing server callbacks.
- Configure SMTP and branded transactional templates.
- Add resend verification and token-expiry UX.
- Persist onboarding intent, default aspect ratio, default project/workspace.
- Implement proper server-side sign-out and session revocation.
- Add security settings: password change, session list, revoke one/all.
- Add avatar upload through storage pipeline.
- Add change-email reverification.
- Add account export/delete with retention/anonymization rules.
- Replace admin direct user insertion with invitation or account-creation workflow.
- Add audit events and browser tests for every account flow.

### Exit criteria

A new user can register, verify, onboard, log out/in, recover password, manage sessions, and delete their account without manual DB work.

## Stage 3 — Make workspace and project foundations real

### Tasks

- Implement active workspace resolution and switch endpoint.
- Scope dashboard, projects, assets, jobs, billing, templates, and brand kits consistently.
- Implement workspace CRUD, invitations, members, role changes, revoke, ownership transfer.
- Enforce team seats and capability checks.
- Implement full project CRUD, search, pagination, archive, trash, restore, permanent delete.
- Implement authorized project detail with tabs for overview/assets/jobs/activity/settings.
- Add project usage and activity events.
- Enforce project count entitlement.
- Add empty/loading/error/permission states and mobile layout.

### Exit criteria

Switching workspace changes all data consistently; unauthorized project URLs never leak data; project lifecycle and deletion cleanup are tested.

## Stage 4 — Build the real upload and asset pipeline

### Tasks

- Add `POST /api/uploads/init` to create UploadSession and signed URL.
- Validate filename, size, expected MIME, project permission, quota.
- Upload directly from browser with progress, retry, pause/cancel where feasible.
- Add completion endpoint that HEAD-checks object size and checksum.
- Sniff actual content type; reject mismatch and suspicious files.
- Extract image/video/audio metadata in a worker.
- Generate thumbnail/poster and store in thumbnail bucket.
- Promote object from quarantine/upload bucket to permanent assets bucket.
- Create Asset and initial AssetVersion only after successful verification.
- Implement signed preview/download with authorization and short TTL.
- Implement asset grid/list/detail, rename, folder, tags, search, filters, pagination.
- Implement soft delete, restore, permanent deletion, version history, lineage.
- Reconcile DB/object storage and delete abandoned upload objects.
- Add storage quota calculations and enforcement.

### Exit criteria

An uploaded file survives restart, appears with preview/metadata, downloads correctly, is permission-scoped, and is deleted from both DB and storage according to lifecycle policy.

## Stage 5 — Expand and containerize the mock AI contract

### Tasks

- Give `mock-openai` its own production Dockerfile and health endpoint.
- Add it to compose with internal network-only port where appropriate.
- Add capability-specific deterministic endpoints/adaptation for image, video, background removal, watermark removal, inpaint, upscale, and text.
- Generate response fixture based on operation + request hash/seed.
- Return request ID, model, usage/cost estimate, status, output URLs, MIME, and metadata.
- Add optional asynchronous mock jobs with queued/running/completed polling, or keep synchronous provider call while platform job remains asynchronous.
- Add test controls for delay, HTTP 429, 500, timeout, empty output, invalid MIME, and malformed JSON—available only in test/dev.
- Protect fixture files with internal network or signed short-lived URLs.
- Add contract tests shared by mock server and adapter.
- Load models in UI from DB catalog, never hardcode names/costs.

### Exit criteria

Every launch capability can be exercised in success and failure modes through the same provider adapter contract used by production integrations later.

## Stage 6 — Complete job orchestration and output ingestion

### Tasks

- Store `Job.idempotencyKey` and enforce scoped uniqueness.
- Create job, outbox, reservation, and immutable actor/billing scope atomically.
- Perform preflight entitlement, balance, model, file, and operation validation.
- Create JobAttempt on every provider attempt.
- Increment attempts and record start/end/status/error/provider request ID.
- Add operation-specific timeouts, retry classification, exponential backoff, and dead-letter handling.
- Add progress/stage events.
- Add cancellation request API and worker cancellation checkpoints.
- Add safe retry API creating a new attempt/job according to idempotency rules.
- Fetch outputs by streaming with size/time limits.
- Validate HTTP response, MIME, dimensions/duration, and checksum.
- Upload output and thumbnail; create derived asset(s) and link to job.
- Settle reservation only after durable asset commit.
- Release reservation on terminal failure/cancel exactly once.
- Create notification and project activity.
- Add job detail/events UI and replace fragile polling with controlled polling/SSE as chosen.

### Exit criteria

Success means a durable asset exists; failure means no charge remains reserved; cancellation is consistent across DB, queue, worker, storage, and UI.

## Stage 7 — Deliver image generation

### Tasks

- Build capability-specific image creation page.
- Project/model picker from APIs.
- Prompt, negative prompt, style, aspect ratio, dimensions, count, seed, format.
- Input validation and moderation feedback.
- Live cost estimate from server.
- Submit with idempotency key and prevent double-click duplicate jobs.
- Show queue/running/progress/failure/cancel states.
- Show generated image gallery with durable previews.
- Download original, rename, move, add tags/folder, create variation, use as input.
- Preserve exact prompt/parameters/model/seed in asset provenance.
- Add responsive and accessibility tests.

### Exit criteria

Image generation passes a full browser test from fresh signup to downloaded durable asset and exact one-time credit charge.

## Stage 8 — Deliver removal workflows

### Background removal tasks

- Dedicated page and operation schema.
- Upload/asset picker with one valid image.
- Edge/refine controls and output format.
- Mock provider response with transparent PNG.
- Derived asset and lineage.
- Before/after slider and checkerboard preview.
- Download/retry/use-as-input.

### Visible-watermark removal tasks

- Dedicated page and operation schema.
- Ownership/permission attestation required before submission.
- Optional region/mask editor saved as an input artifact/metadata.
- Abuse rate limit, audit event, and admin visibility.
- Mock cleaned output and derived asset lineage.
- Comparison/retry/download UX.
- Clear policy messaging and reporting process.

### Exit criteria

Both operations are end-to-end, storage-backed, correctly charged/refunded, and testable with deterministic fixtures.

## Stage 9 — Connect real local media tools

### Tasks

- Install/pin FFmpeg and verify codecs in worker image.
- Remove arbitrary filesystem paths from API contract.
- Add typed operations using asset IDs.
- Implement worker source download and output upload before temp cleanup.
- Wire resize/crop/compress/convert and thumbnail operations.
- Wire video probe/trim/resize/transcode/frame/join/crossfade/subtitles/overlay/export.
- Add resource limits, timeout, disk quota, max duration/resolution, concurrency.
- Capture progress from FFmpeg where possible.
- Create derived assets and lineage for every output.
- Build usable tool forms and previews.
- Add golden-file tests for media outputs.

### Exit criteria

Each visible tool creates a persistent derived asset and works in the deployed container, not only on a developer machine.

## Stage 10 — Complete billing and entitlements with mock checkout

### Tasks

- Implement plan catalog and plan comparison UI.
- Apply model, project, storage, export, and seat entitlements server-side.
- Implement mock checkout that creates a payment/order, simulates verified settlement through the same internal service, grants credits, and creates invoice.
- Keep real gateway webhook support isolated until configured.
- Add top-up packages and safe idempotency.
- Add subscription start/change/cancel/renew and recurring grant scheduling.
- Serialize invoice numbering safely.
- Generate PDF through invoice package, upload it, and serve signed download.
- Add billing profile/tax fields where required.
- Add usage by operation/project/model and low-credit alerts.
- Add refund/adjustment controls and immutable audit evidence.

### Exit criteria

A user can acquire mock credits, spend them once, see usage and ledger, and download a generated invoice; all financial invariants are test-proven.

## Stage 11 — Finish notifications, support, templates, brand kits, and admin

### User tasks

- Real notification bell/count/page/read actions/preferences.
- Job/invite/billing/support notifications.
- Support ticket detail/thread/attachments/close/reopen.
- Template browse/search/detail/apply.
- Brand-kit full CRUD, logo/font/media, default selection, apply to jobs.

### Admin tasks

- Fix dashboard metric interpolation.
- User details/invite/ban/unban/session revoke.
- Workspace/member support.
- Provider/model safe CRUD and health tests.
- Job detail/events/attempts/cancel/retry.
- Support queue and reply.
- Billing/plan/invoice/payment/refund operations.
- Storage/queue/worker/provider health dashboards.
- Audit filtering/export.
- Feature flags controlling every non-launch module.

### Exit criteria

No visible admin or user control is decorative; every sensitive admin action is permission-scoped and audited.

## Stage 12 — Production hardening and release

### Tasks

- Reproducible builds with lockfile and frozen installs.
- Multi-stage minimal non-root images.
- Complete compose/Kubernetes deployment contract.
- Migration/seed separation and startup ordering.
- Readiness/liveness endpoints for web/workers/mock provider.
- Metrics, structured logs, traces/correlation IDs, dashboards, alerts.
- Backup and tested restore for PostgreSQL and MinIO.
- Rate-limit/load tests and queue capacity test.
- Browser E2E suite for every Release 1 journey.
- Accessibility checks against WCAG 2.2 AA targets.
- Mobile/responsive matrix and visual regression.
- Security tests for IDOR, privilege escalation, SSRF, upload attacks, CSRF, session revocation, rate limits.
- Data retention and deletion tests.
- Staging smoke test and rollback exercise.
- Update documentation/runbooks and remove misleading completed checklists.

### Exit criteria

All release gates below pass in a production-like staging environment and the exact deployed image digests are approved.

---

## 9. Release gates

### Gate A — Feature truthfulness

- No placeholder text claims future behavior.
- No visible button, selector, tab, card, or CTA is inert.
- Unreleased modules are feature-flagged off.

### Gate B — Core user journey

A clean browser session can complete:

1. register and verify;
2. onboard;
3. create/switch workspace and project;
4. upload an image;
5. generate an image through mock AI;
6. remove background;
7. remove a visible watermark after attestation;
8. view outputs in assets/project;
9. download originals;
10. inspect exact credit usage and invoice;
11. receive and read notifications;
12. open and reply to a support ticket;
13. log out and revoke sessions.

### Gate C — Financial invariants

- one job can reserve once;
- one successful job settles once;
- failed/cancelled job releases once;
- settled reservation cannot release;
- released reservation cannot settle;
- concurrent requests cannot produce negative or inconsistent balances;
- idempotent retries never duplicate charges or jobs.

### Gate D — Storage invariants

- every active asset references an existing authorized object;
- every generated success has output asset(s);
- downloads are signed and expire;
- temporary files are removed;
- permanent deletion removes object and metadata according to policy;
- reconciliation identifies orphan DB rows and orphan objects.

### Gate E — Authorization

- cross-user/project/workspace IDOR tests pass;
- revoked members immediately lose access;
- banned users lose access and active sessions are invalidated;
- normal users cannot reach provider, model, credit adjustment, or admin actions;
- worker authorization context cannot be replayed.

### Gate F — Operations

- health/readiness reflects DB, Redis, MinIO, queues, and mock provider;
- backup restore is proven;
- queue recovery and dead-letter recovery are proven;
- deployment rollback is proven;
- alerts trigger for job failure rate, queue delay, storage failure, provider outage, and reservation anomalies.

---

## 10. Testing matrix

| Layer | Required tests |
|---|---|
| Unit | validators, job state machine, billing reservation state, entitlement calculation, storage key safety, URL/SSRF validation |
| Database integration | concurrent credits, idempotent jobs, outbox publication, reservation settle/release, workspace authorization, deletion lifecycle |
| Contract | all mock provider capabilities and injected errors; adapter parsing and timeouts |
| Worker integration | provider output ingestion, media output upload, cancellation, retry, temp cleanup, dead-letter handling |
| API integration | success, validation, unauthenticated, unauthorized, cross-workspace, rate-limit, idempotency for every route |
| Browser E2E | all core user and admin journeys in desktop/mobile viewports |
| Accessibility | keyboard, focus, labels, announcements, contrast, reduced motion |
| Security | IDOR, CSRF, SSRF, malicious upload, session revoke, banned user, privilege escalation |
| Performance | large uploads, concurrent jobs, queue throughput, asset pagination, dashboard query budgets |
| Resilience | Redis interruption, provider timeout, MinIO interruption, worker restart, duplicate message, DB retry |

---

## 11. Recommended implementation order

1. Freeze/hide incomplete scope.
2. Fix privilege leaks and credits before allowing any further generation.
3. Complete auth/workspace/project context.
4. Complete upload/storage/assets.
5. Complete mock provider contract.
6. Complete job orchestration/output ingestion.
7. Ship image generation.
8. Ship background and visible-watermark removal.
9. Ship real local media tools.
10. Complete billing/invoices/entitlements.
11. Complete support/notifications/admin.
12. Harden, test, stage, and release.

The team must not build more page shells before completing the storage, job, billing, and authorization foundations. The biggest risk is not missing visual pages; it is claiming success while outputs, charges, permissions, and objects are inconsistent.

---

## 12. Audit limitations

This was a static source audit. Dependency installation and the full test/build suite could not be executed in the audit environment because package retrieval was unavailable. Therefore this report does not claim that the repository currently compiles or that existing tests pass. The implementation process must begin by installing from the committed lockfile in CI and recording a baseline for lint, typecheck, tests, build, migrations, and container smoke tests.
