# AI Media Platform — Final Master Production To-Do Checklist

This is the authoritative implementation checklist. Existing repository checklists and the uploaded draft are inputs, not completion evidence.

## P0 — Stop unsafe launch behavior

### Scope and feature truthfulness

- [ ] P0-001 Create `ReleaseFeature` manifest with route, feature flag, owner, API, permission, test IDs, and state.
- [ ] P0-002 Hide all unimplemented routes from sidebar, header, CTAs, command/search, sitemap, and robots-visible links.
- [ ] P0-003 Remove all placeholder “StateGrid”, fake counters, fixed progress, static notification count, and unrelated “Lunexa” copy from released pages.
- [ ] P0-004 Add a CI test that fails when a released navigation item points to a missing/placeholder route.
- [ ] P0-005 Define launch operations and exact inputs, limits, costs, timeouts, output formats, retention, and ownership rules.

### Provider security

- [ ] P0-010 Delete provider credential/base-URL controls from normal user settings.
- [ ] P0-011 Require an admin provider-management capability for `/api/settings/openai` or remove this route.
- [ ] P0-012 Require authentication/admin authorization for `/api/providers`, or replace it with a safe model catalog.
- [ ] P0-013 Never return provider base URL, encrypted credential, custom headers, or topology to a customer response.
- [ ] P0-014 Add provider URL parser and allowlist.
- [ ] P0-015 Block loopback, link-local, metadata endpoints, private ranges, unsupported schemes, embedded credentials, and DNS rebinding targets unless explicitly permitted for internal mock service.
- [ ] P0-016 Remove the fixed encryption-key fallback and fail production startup when key is absent/invalid/placeholder.
- [ ] P0-017 Add credential rotation and audit event.

### Billing correctness

- [ ] P0-020 Add/migrate durable credit account record per chosen personal/workspace billing scope.
- [ ] P0-021 Add available/reserved balance and concurrency/version mechanism, or advisory lock all ledger writes.
- [ ] P0-022 Make one reservation unique per job.
- [ ] P0-023 Implement reservation states `PENDING`, `SETTLED`, `RELEASED`, `EXPIRED`.
- [ ] P0-024 Reserve funds once during job transaction.
- [ ] P0-025 Settle by converting reserved funds to spent without another debit.
- [ ] P0-026 Release only a pending reservation and credit it back once.
- [ ] P0-027 Reject settle-after-release and release-after-settle.
- [ ] P0-028 Make reserve/settle/release idempotent by unique references/constraints.
- [ ] P0-029 Add concurrent reserve tests using real PostgreSQL.
- [ ] P0-030 Add exact-balance success test.
- [ ] P0-031 Add provider-success/database-failure recovery test.
- [ ] P0-032 Add duplicate worker delivery test.
- [ ] P0-033 Add stuck-reservation reconciliation job and alert.

### Job correctness

- [ ] P0-040 Persist `Job.idempotencyKey`, not only JSON input.
- [ ] P0-041 Add scoped uniqueness for idempotency.
- [ ] P0-042 Create job, outbox, reservation, actor ID, workspace ID, and billing account atomically.
- [ ] P0-043 Add typed job operation/capability.
- [ ] P0-044 Add allowed state-transition service.
- [ ] P0-045 Remove all `status as any` writes.
- [ ] P0-046 Add explicit user/admin cancel API.
- [ ] P0-047 Coordinate cancellation with BullMQ and worker checkpoints.
- [ ] P0-048 Add safe retry action and policy.
- [ ] P0-049 Add operation deadline, heartbeat, and timeout handling.
- [ ] P0-050 Add JobAttempt creation and update per attempt.
- [ ] P0-051 Record provider request ID, latency, safe error code, and redacted raw response metadata.

### Generated asset persistence

- [ ] P0-060 Stream provider output instead of retaining only external URL.
- [ ] P0-061 Enforce maximum download bytes/time and redirect policy.
- [ ] P0-062 Sniff MIME and validate output dimensions/duration.
- [ ] P0-063 Compute checksum.
- [ ] P0-064 Upload original result into generated/assets bucket.
- [ ] P0-065 Generate and upload image thumbnail or video poster.
- [ ] P0-066 Create Asset and AssetVersion.
- [ ] P0-067 Link output to parent input asset(s) and Job.
- [ ] P0-068 Commit asset and job success before settling reservation, with an explicit recoverable saga/transaction boundary.
- [ ] P0-069 Delete partial objects on terminal failure or mark them for reconciliation.
- [ ] P0-070 Add output-ingestion idempotency so worker retry does not duplicate assets.

### Upload pipeline

- [ ] P0-080 Create upload-init API using `signedUploadUrl()`.
- [ ] P0-081 Create UploadSession before issuing URL.
- [ ] P0-082 Enforce project permission, quota, type, and size before URL issuance.
- [ ] P0-083 Browser uploads directly with progress and retry.
- [ ] P0-084 Create upload-complete API.
- [ ] P0-085 HEAD-check object and expected byte size.
- [ ] P0-086 Verify checksum where supplied/required.
- [ ] P0-087 Sniff true MIME and reject mismatch.
- [ ] P0-088 Process metadata and thumbnail.
- [ ] P0-089 Promote object and create active asset only after validation.
- [ ] P0-090 Clean abandoned sessions and actual objects.

### Production configuration/deployment

- [ ] P0-100 Add Dockerfile for mock provider.
- [ ] P0-101 Add mock provider to app compose.
- [ ] P0-102 Add assets bucket to MinIO initialization.
- [ ] P0-103 Add migration service/job before web/workers.
- [ ] P0-104 Add health checks to web and all workers/mock provider.
- [ ] P0-105 Add restart policies and resource limits.
- [ ] P0-106 Install pinned FFmpeg/ffprobe in media worker image.
- [ ] P0-107 Run containers as non-root.
- [ ] P0-108 Use committed lockfile and frozen installation in Docker.
- [ ] P0-109 Fail startup for missing auth secret, encryption key, internal token, database, Redis, and S3 config.
- [ ] P0-110 Enable secure cookies and exact trusted origins in production.

## P1 — Complete the user panel

### Account/auth

- [ ] P1-001 Prove signup and account creation browser flow.
- [ ] P1-002 Configure verification email and resend endpoint/UI.
- [ ] P1-003 Configure forgot-password email and reset token consumption.
- [ ] P1-004 Add reset success/failure/expired-token states.
- [ ] P1-005 Persist onboarding selections.
- [ ] P1-006 Implement proper sign-out and server session invalidation.
- [ ] P1-007 Add active sessions/device list.
- [ ] P1-008 Add revoke one/all sessions.
- [ ] P1-009 Add change password with reauthentication.
- [ ] P1-010 Add change email and reverification.
- [ ] P1-011 Add avatar upload through real asset pipeline.
- [ ] P1-012 Add account export/delete workflow.
- [ ] P1-013 Enforce banned/suspended account on pages, APIs, workers, and existing sessions.
- [ ] P1-014 Replace admin direct DB user creation with invitation/account provisioning.

### Workspace

- [ ] P1-020 Implement workspace list/create/update.
- [ ] P1-021 Implement active workspace selection and persistence.
- [ ] P1-022 Scope every dashboard query to active workspace/personal context.
- [ ] P1-023 Implement invitation create/resend/revoke/expiry.
- [ ] P1-024 Implement invitation acceptance.
- [ ] P1-025 Implement member list and role change.
- [ ] P1-026 Implement member revoke/remove.
- [ ] P1-027 Implement ownership transfer.
- [ ] P1-028 Enforce seats and capabilities.
- [ ] P1-029 Audit all membership changes and invalidate permission cache.

### Projects

- [ ] P1-040 Add project detail API and authorized page query.
- [ ] P1-041 Add rename/description/cover/brand-kit/template.
- [ ] P1-042 Add project search/sort/pagination.
- [ ] P1-043 Add archive/unarchive.
- [ ] P1-044 Add trash/restore.
- [ ] P1-045 Add permanent delete with assets/jobs/storage cleanup policy.
- [ ] P1-046 Add project activity timeline.
- [ ] P1-047 Add project assets tab.
- [ ] P1-048 Add project jobs tab with detail/events.
- [ ] P1-049 Enforce max-project entitlement.
- [ ] P1-050 Add duplicate project where included in scope.

### Assets

- [ ] P1-060 Replace metadata-only table with functional grid/list switch.
- [ ] P1-061 Add signed thumbnail and preview.
- [ ] P1-062 Add asset detail route.
- [ ] P1-063 Add signed original download.
- [ ] P1-064 Add rename.
- [ ] P1-065 Add folders and move.
- [ ] P1-066 Add tags.
- [ ] P1-067 Add search, kind/date/project filters, sort, pagination.
- [ ] P1-068 Add bulk select/move/tag/delete/download.
- [ ] P1-069 Add soft delete/restore/permanent delete.
- [ ] P1-070 Add version list and restore.
- [ ] P1-071 Show generation/source lineage and exact job parameters.
- [ ] P1-072 Add storage usage/quota display and enforcement.

### Image generation

- [ ] P1-080 Create `/create/image` page.
- [ ] P1-081 Query safe model catalog by `text_to_image` capability.
- [ ] P1-082 Add project selector and quick project create.
- [ ] P1-083 Add prompt, negative prompt, style, aspect ratio, dimensions, count, seed, format.
- [ ] P1-084 Validate server-side and client-side using shared schema.
- [ ] P1-085 Display authoritative credit estimate and available balance.
- [ ] P1-086 Add idempotent submission and double-click protection.
- [ ] P1-087 Show queued/running/progress/cancel/failure/retry states.
- [ ] P1-088 Show durable results with actions.
- [ ] P1-089 Add generate variation/use as input.
- [ ] P1-090 Preserve provenance in job/asset metadata.

### Background removal

- [ ] P1-100 Create `/create/background-remove` page.
- [ ] P1-101 Add upload/asset picker restricted to supported images.
- [ ] P1-102 Add output format and edge/refinement parameters.
- [ ] P1-103 Add mock provider capability/fixture.
- [ ] P1-104 Queue and charge through common job system.
- [ ] P1-105 Persist transparent derived asset.
- [ ] P1-106 Add before/after slider/checkerboard.
- [ ] P1-107 Add download/retry/use-as-input.

### Visible-watermark removal

- [ ] P1-120 Create `/create/watermark-remove` page.
- [ ] P1-121 Add supported source upload/asset picker.
- [ ] P1-122 Require ownership/permission attestation.
- [ ] P1-123 Persist attestation version/time/user/job.
- [ ] P1-124 Add optional rectangle/mask editor.
- [ ] P1-125 Store mask as asset/metadata safely.
- [ ] P1-126 Add mock provider capability/fixture.
- [ ] P1-127 Add per-user/IP abuse limits.
- [ ] P1-128 Persist cleaned derived asset and lineage.
- [ ] P1-129 Add before/after comparison and adjusted-mask retry.
- [ ] P1-130 Surface operation in admin audit/moderation views.

### Video generation

- [ ] P1-140 Create capability-specific video page or properly complete current Create page.
- [ ] P1-141 Add duration/aspect/seed/input image parameters supported by mock contract.
- [ ] P1-142 Persist video result to MinIO.
- [ ] P1-143 Probe metadata and create poster.
- [ ] P1-144 Add player, download, retry, use in tools.

### Local tools

- [ ] P1-150 Define typed media operation schemas.
- [ ] P1-151 Create API that accepts authorized asset IDs, not paths.
- [ ] P1-152 Download source to isolated temp directory.
- [ ] P1-153 Implement resize/crop/compress/convert.
- [ ] P1-154 Implement video probe/trim/resize/transcode.
- [ ] P1-155 Implement frame extraction/join/crossfade/subtitles/overlay/export as exposed.
- [ ] P1-156 Upload output before temp cleanup.
- [ ] P1-157 Create derived asset and lineage.
- [ ] P1-158 Add progress, cancellation, limits, safe errors.
- [ ] P1-159 Remove purely decorative tool controls or connect them.

### Templates and brand kits

- [ ] P1-170 Query published templates and render real cards.
- [ ] P1-171 Add template detail/preview/apply.
- [ ] P1-172 Add category/search/favorites if visible.
- [ ] P1-173 Implement brand-kit update/delete.
- [ ] P1-174 Add logo/media upload.
- [ ] P1-175 Add font/colors/guidelines/product references.
- [ ] P1-176 Add default kit and apply to job parameters.
- [ ] P1-177 Scope template/kit access to workspace and permissions.

### Billing

- [ ] P1-180 Choose personal or workspace billing account and apply consistently.
- [ ] P1-181 Build plan catalog from authoritative source.
- [ ] P1-182 Enforce allowed models, projects, storage, exports, seats, queue priority.
- [ ] P1-183 Implement mock checkout/top-up.
- [ ] P1-184 Process mock payment through production settlement service.
- [ ] P1-185 Add subscription start/change/cancel/renew.
- [ ] P1-186 Add recurring credit scheduler with idempotency.
- [ ] P1-187 Add usage by project/model/operation.
- [ ] P1-188 Serialize invoice numbering.
- [ ] P1-189 Generate invoice PDF, store, download, and email.
- [ ] P1-190 Validate invoice target user/workspace membership.
- [ ] P1-191 Add low-balance alert.

### Notifications/support

- [ ] P1-200 Load notification count from DB.
- [ ] P1-201 Add notification dropdown/page.
- [ ] P1-202 Add mark read/all read and preferences.
- [ ] P1-203 Emit job, billing, invite, and support notifications.
- [ ] P1-204 Add support ticket detail page.
- [ ] P1-205 Add SupportMessage create/list.
- [ ] P1-206 Add attachment upload.
- [ ] P1-207 Add close/reopen and validated statuses.
- [ ] P1-208 Add user notification on staff reply.

### Shell/dashboard

- [ ] P1-220 Connect workspace selector.
- [ ] P1-221 Connect global search or remove it.
- [ ] P1-222 Connect notification bell.
- [ ] P1-223 Connect sidebar collapse and persist preference.
- [ ] P1-224 Replace hardcoded plan/progress with entitlement/usage data.
- [ ] P1-225 Ensure all dashboard metrics are real and workspace-scoped.
- [ ] P1-226 Link each metric/card to an actionable destination.
- [ ] P1-227 Add consistent skeleton/loading/error/empty/permission states.
- [ ] P1-228 Complete mobile navigation and keyboard use.

## P1 — Complete admin operations

- [ ] P1-300 Fix literal interpolation in admin dashboard metrics.
- [ ] P1-301 Add user detail, invite, ban/unban, role, session revoke, delete/anonymize.
- [ ] P1-302 Add workspace/member detail and support actions.
- [ ] P1-303 Add provider CRUD with safe URL validation and secret handling.
- [ ] P1-304 Add provider health test, circuit reset, maintenance, spend/concurrency controls.
- [ ] P1-305 Add model CRUD with capability/config/pricing validation.
- [ ] P1-306 Add job detail/events/attempts/input/output.
- [ ] P1-307 Add state-machine cancel/retry actions.
- [ ] P1-308 Add credit adjustment reason/evidence and approval policy.
- [ ] P1-309 Add plan/product/coupon management where in release scope.
- [ ] P1-310 Add payment/invoice/refund management.
- [ ] P1-311 Add support queue and reply UI.
- [ ] P1-312 Add moderation/abuse view for removal operations.
- [ ] P1-313 Add storage/queue/worker/provider health dashboard.
- [ ] P1-314 Add audit search/filter/export and retention.
- [ ] P1-315 Add feature-flag administration.

## P2 — Production hardening

### API/security

- [ ] P2-001 Adopt shared Zod schema for every request/query/path/response.
- [ ] P2-002 Add standard error codes and correlation IDs.
- [ ] P2-003 Add pagination caps and query budgets.
- [ ] P2-004 Add per-route user/IP rate limits.
- [ ] P2-005 Add CSP, HSTS, nosniff, frame policy, referrer policy, permissions policy.
- [ ] P2-006 Review CSRF on all state-changing forms.
- [ ] P2-007 Add upload content scanning/quarantine process.
- [ ] P2-008 Redact secrets/PII/provider raw responses from logs.
- [ ] P2-009 Add data retention and deletion policy/tests.
- [ ] P2-010 Add backup encryption and secret rotation runbooks.

### Worker/resilience

- [ ] P2-020 Add queue metrics and alerts.
- [ ] P2-021 Add operation-specific retries/backoff/dead-letter queues.
- [ ] P2-022 Add worker heartbeat and stale-job recovery.
- [ ] P2-023 Add output-ingestion/storage reconciliation.
- [ ] P2-024 Add graceful shutdown and in-flight job handling.
- [ ] P2-025 Add provider timeout handling that clears timers and creates fresh signal per retry.
- [ ] P2-026 Add provider health/failover strategy.
- [ ] P2-027 Correct provider spend-window accounting and test daily/monthly rollover.
- [ ] P2-028 Add queue priority from entitlement.

### Observability/operations

- [ ] P2-040 Add liveness and readiness endpoints for every service.
- [ ] P2-041 Readiness checks DB, Redis, MinIO, queue, and mock provider.
- [ ] P2-042 Add structured request/job correlation across web and workers.
- [ ] P2-043 Add metrics dashboards and alerts.
- [ ] P2-044 Add PostgreSQL backup and restore drill.
- [ ] P2-045 Add MinIO backup/versioning and restore drill.
- [ ] P2-046 Add migration rollback/forward-fix runbook.
- [ ] P2-047 Add deployment rollback exercise.
- [ ] P2-048 Add incident runbooks for provider outage, queue backlog, storage outage, billing anomaly.

### Testing/release

- [ ] P2-060 Add Playwright browser stack.
- [ ] P2-061 Add signup/verify/onboarding E2E.
- [ ] P2-062 Add workspace/project E2E.
- [ ] P2-063 Add upload/asset lifecycle E2E.
- [ ] P2-064 Add image generation E2E.
- [ ] P2-065 Add background-removal E2E.
- [ ] P2-066 Add watermark-removal E2E with attestation.
- [ ] P2-067 Add cancellation/failure/refund E2E.
- [ ] P2-068 Add mock checkout/invoice E2E.
- [ ] P2-069 Add notification/support E2E.
- [ ] P2-070 Add admin privilege E2E.
- [ ] P2-071 Add IDOR/privilege/security tests.
- [ ] P2-072 Add accessibility automated and manual checklist.
- [ ] P2-073 Add mobile viewport and visual regression suite.
- [ ] P2-074 Add load tests for uploads, job creation, queue throughput, assets listing.
- [ ] P2-075 Add resilience tests for Redis/provider/MinIO interruption and worker restart.
- [ ] P2-076 Require all release gates in production-like staging.

## Definition of done for every checklist item

An item is complete only when:

- code and schema/migration are merged;
- authorization and validation are server-side;
- success, validation, unauthorized, failure, retry, and empty states are implemented where applicable;
- audit/activity/notification behavior is implemented where required;
- unit/integration/browser tests pass;
- observability is present;
- documentation/runbook is updated;
- the feature is enabled only after its release gate passes.


## P3 — Later modules from the broader product plan

### Editor/OpenCut

- [ ] P3-001 Create `packages/editor-contract` and versioned EditorDocument schema.
- [ ] P3-002 Pin an exact OpenCut upstream commit and preserve MIT notices/SBOM.
- [ ] P3-003 Complete architecture spike without direct core DB/MinIO access.
- [ ] P3-004 Implement one-time editor sessions and short-lived asset access.
- [ ] P3-005 Implement autosave revisions and optimistic conflict handling.
- [ ] P3-006 Implement essential timeline operations with undo/redo.
- [ ] P3-007 Convert editor export into core media Job and durable Asset.
- [ ] P3-008 Pass editor security, performance, recovery, and disable/rollback gates.

### Audio studio

- [ ] P3-020 Add mock `text_to_speech` and `music_generate` provider contracts.
- [ ] P3-021 Add Voice/model catalog and entitlement rules without exposing provider secrets.
- [ ] P3-022 Add text/voice/format/duration validation and cost estimate.
- [ ] P3-023 Ingest audio output into MinIO and extract duration/codec/waveform.
- [ ] P3-024 Add audio player, download, project/asset actions, cancel/retry.
- [ ] P3-025 Add exact credit and browser acceptance tests.

### Product ad builder

- [ ] P3-040 Define campaign/product/concept/storyboard/scene domain contracts.
- [ ] P3-041 Implement resumable multi-step draft persistence.
- [ ] P3-042 Generate each scene through common Job API and durable assets.
- [ ] P3-043 Add per-scene retry and cost accounting.
- [ ] P3-044 Assemble approved scenes through media worker/editor export.
- [ ] P3-045 Add project lineage and complete E2E.

### Publishing/integrations

- [ ] P3-060 Define connected-account/token encryption and consent model.
- [ ] P3-061 Implement provider-specific publish adapters behind common contract.
- [ ] P3-062 Add schedule/timezone, retries, idempotency, reconciliation, revocation.
- [ ] P3-063 Add status/history/error recovery and audit.
- [ ] P3-064 Pass external API security and failure-mode tests before release.

### Public API/MCP

- [ ] P3-080 Define scoped API keys with hash-only storage, rotation, expiry, rate limits.
- [ ] P3-081 Reuse the same command/authorization/job services as UI.
- [ ] P3-082 Add OpenAPI/SDK contract and webhook delivery/retry/signature.
- [ ] P3-083 Add MCP tools only after per-tool authorization and audit review.
