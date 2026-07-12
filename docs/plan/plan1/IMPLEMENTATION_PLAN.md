# Plan 1 — ISS Platform Implementation Plan

## 1. Goal

Build a secure, profitable, self-hostable AI media platform that acquires users through free image/video utilities and monetizes complete generation and finishing workflows. The first release must support configurable external AI providers, credit-based billing, image/video processing, project management, and strong operational controls without embedding application code in the infrastructure Compose stack.

## 2. Non-negotiable architecture decisions

| Area | Decision |
|---|---|
| Language | TypeScript across web and workers |
| Web | Next.js App Router |
| Background work | Node.js workers with BullMQ |
| Permanent database | PostgreSQL |
| Queue/cache/locks | Redis only; never authoritative business storage |
| Media storage | MinIO with private buckets and signed URLs |
| Media processing | FFmpeg, FFprobe, Sharp, and isolated native tools |
| Infrastructure development | Docker Compose; one service per dependency |
| Application deployment | Separate from infrastructure Compose |
| AI providers | Admin-configurable provider/model registry with normalized adapters |
| Billing | Subscriptions, project passes, and metered credits |
| Invoices | Internal plain PDF invoices; no accounting integration |
| Secrets | Encrypted at rest, never exposed to browser or logs |

## 3. Target repository architecture

```text
root/
├── applications/
│   ├── web/
│   ├── worker-generation/
│   ├── worker-media/
│   └── worker-system/
├── packages/
│   ├── database/
│   ├── auth/
│   ├── queue/
│   ├── storage/
│   ├── contracts/
│   ├── validation/
│   ├── billing/
│   ├── credits/
│   ├── provider-sdk/
│   ├── observability/
│   └── config/
├── compose.yaml
├── infrastructure/
└── docs/
```

## 4. Delivery principles

1. Start as a modular monolith plus independent workers, not dozens of microservices.
2. Make every external callback, payment operation, queue job, and ledger mutation idempotent.
3. Persist business truth before acknowledging success.
4. Assume providers fail, duplicate callbacks, change schemas, expire URLs, and return malformed media.
5. Never pass untrusted values through a shell command string.
6. Every paid operation must have a deterministic reservation, settlement, and refund path.
7. Every feature needs acceptance criteria, telemetry, failure states, and tests before completion.
8. Free tools must be useful but must lead naturally into saved projects and paid workflows.

---

# Phase 0 — Product, policy, and commercial definition

## Objectives

Remove ambiguity before implementation and define what is legally, technically, and financially supportable.

## Tasks

### Product scope
- Define launch tools: image watermark removal, supported video watermark removal, basic clip joining, text-to-video, image-to-video, generation history, projects, and downloads.
- Define paid launch features: higher generation limits, premium models, saved brand kits, longer projects, advanced exports, and advertisement builder foundations.
- Explicitly distinguish visible watermark removal from invisible provenance systems.
- Define supported media formats, maximum upload sizes, durations, resolutions, frame rates, and retention periods.
- Define unsupported use cases and user-facing error messages.

### Provider and licensing review
- Record provider terms, commercial-use rights, retention, moderation, geographic availability, output ownership, rate limits, refund behavior, and API resale restrictions.
- Allow only authorized commercial APIs; prohibit consumer-account automation and browser scraping.
- Define provider-specific attribution or watermark obligations.
- Create a versioned provider compliance register with review dates.

### Abuse and safety policy
- Define prohibited impersonation, non-consensual likeness/voice use, fraud, sexual exploitation, political deception, and copyright abuse.
- Define age restrictions and escalation paths.
- Define upload retention, deletion, legal hold, and complaint handling.
- Define whether public figures, minors, and voice cloning require additional controls.

### Financial model
- Establish credits as an internal pricing abstraction.
- Define raw provider cost, FX buffer, payment fee, failure reserve, infrastructure allocation, tax handling, and margin floor.
- Set maximum daily/monthly spend at provider, tenant, user, and platform levels.
- Define refund rules for provider failure, policy rejection, cancellation, duplicate charge, and unusable output.

## Acceptance criteria
- Product requirements document approved.
- Provider compliance register completed for every enabled model.
- Pricing model proves a positive target contribution margin under expected failures.
- Safety policy and user terms are ready before public generation access.

---

# Phase 1 — Repository and engineering foundation

## Objectives

Create a reproducible monorepo with strict contracts, test infrastructure, and deterministic configuration.

## Tasks

### Monorepo
- Initialize pnpm workspaces and Turborepo.
- Configure Node.js version, Corepack, lockfile policy, and package boundaries.
- Enable strict TypeScript, no implicit any, exact optional properties, and no unchecked indexed access where practical.
- Add ESLint, Prettier, import boundaries, circular-dependency detection, and commit hooks.
- Add shared environment validation with Zod; fail fast on invalid configuration.

### Shared packages
- `database`: schema, migrations, transaction helpers, and repository primitives.
- `contracts`: job payloads, events, provider requests/results, API errors, and versioning.
- `queue`: BullMQ clients, queue names, retry policies, deduplication, and dead-letter conventions.
- `storage`: MinIO client, bucket policy, signed upload/download URLs, and object metadata.
- `credits`: reservation and settlement domain logic.
- `provider-sdk`: adapter interfaces and normalized capabilities.
- `observability`: logging, trace IDs, metrics names, and redaction.
- `config`: application-specific typed environment loaders.

### CI
- Install, lint, type-check, unit-test, build, and migration validation.
- Verify Compose YAML and shell scripts.
- Add dependency vulnerability scanning, secret scanning, and license checks.
- Build production artifacts from a clean checkout.
- Block merge when migrations are destructive without explicit approval.

## Acceptance criteria
- A clean clone can install and pass all checks with documented commands.
- Shared packages have no application-specific imports.
- CI blocks type, lint, test, secret, and migration failures.

---

# Phase 2 — Infrastructure and local developer experience

## Objectives

Provide reliable local dependencies while keeping application execution separate.

## Tasks

### Compose services
- PostgreSQL with health check, named volume, password authentication, and UTF-8 database.
- Redis with password, append-only persistence, no-eviction policy, and health check.
- MinIO with private buckets, named volume, initialization job, and health check.
- Mailpit with persisted development messages and health check.
- Optional Adminer profile; never expose it publicly.

### Scripts
- Bootstrap generated URL-safe secrets.
- Start, stop, status, logs, and health commands.
- PostgreSQL custom-format backup and guarded restore.
- Destructive reset requiring an exact confirmation phrase.
- Document LAN binding risks and host firewall requirements.

### Application connectivity
- Publish a generated `.env.application.example` showing local endpoints without secrets.
- Test connections from the Mac host and from a separate application container.
- Verify MinIO signed upload and download behavior.
- Verify Redis supports BullMQ scripts and blocking operations.

### Backup and recovery
- Define backup retention and off-site copy strategy.
- Test database restore into a clean volume.
- Test recovery when a container is replaced but volumes remain.
- Document which MinIO buckets require backups and which are temporary.

## Acceptance criteria
- One bootstrap and one start command produce healthy dependencies.
- Data survives `docker compose down` and container replacement.
- Restore procedure is demonstrated and recorded.
- No application code runs in this Compose project.

---

# Phase 3 — Data model and transactional integrity

## Objectives

Create a schema that supports projects, media, providers, jobs, payments, credits, subscriptions, and auditability.

## Core entities

### Identity and access
- User, session, verification token, password credential, OAuth account.
- Organization/workspace, membership, role, permission, invitation.
- Security event, trusted device, login attempt, account restriction.

### Projects and assets
- Project, project version, folder, asset, asset variant, asset relation.
- Upload session, storage object, checksum, MIME metadata, media probe data.
- Brand kit, product profile, character profile, prompt template.

### Providers and models
- Provider, provider credential, endpoint configuration, health state.
- Model, capability, input schema, output schema, pricing rule, margin rule.
- Provider-model mapping, fallback route, country restriction, availability schedule.
- Configuration version snapshots attached to every job.

### Jobs
- Job, job attempt, external provider job, job event, progress snapshot.
- Input reference, output reference, normalized error, cancellation request.
- Queue delivery record, webhook receipt, polling cursor, dead-letter record.

### Billing
- Plan, plan version, subscription, entitlement, usage allowance.
- Credit account, immutable ledger entry, reservation, settlement, refund.
- Payment order, payment transaction, gateway event, chargeback.
- Invoice, invoice line, tax breakdown, credit note, numbering sequence.

### Operations
- Audit log, moderation decision, policy rule version, abuse report.
- Notification, email delivery, retention rule, cleanup record.

## Integrity requirements
- Money uses integer minor units; never floating point.
- Credits use integer units with explicit unit semantics.
- Every ledger entry is immutable and balanced against a reservation or business reason.
- Every gateway/provider webhook has a unique idempotency key.
- Storage records include checksum, size, content type, owner, retention class, and deletion status.
- Soft deletion does not replace retention cleanup and object deletion.
- Sensitive credentials are envelope-encrypted and separately authorized.

## Acceptance criteria
- Migrations run forward on empty and populated databases.
- Concurrency tests prove no double credit spending.
- Duplicate webhooks and duplicate queue deliveries produce one outcome.
- Audit trail can reconstruct every paid generation from purchase to output/refund.

---

# Phase 4 — Web application foundation

## Objectives

Deliver secure user and admin surfaces with clear project and billing workflows.

## Tasks

### Public site and SEO
- Fast landing pages for each free tool and primary paid workflow.
- Server-rendered metadata, canonical URLs, sitemap, robots rules, structured data, and Open Graph.
- Original guides, compatibility pages, privacy explanation, and changelog.
- Accessible upload controls, mobile layouts, keyboard navigation, and clear status states.

### Authentication and authorization
- Email verification, password reset, session rotation, CSRF protection, and secure cookies.
- Optional OAuth providers.
- Role-based authorization for user, support, finance, moderator, and administrator.
- Resource-level checks for every project, asset, job, invoice, and provider record.
- Re-authentication for API key reveal/change, payout/billing actions, and destructive operations.

### User dashboard
- Project list, search, filters, recent assets, generation jobs, and status.
- Credit balance with transparent pending reservations and ledger history.
- Plans, purchases, invoices, payment methods, and cancellation.
- Storage/retention indicators and manual deletion.
- Notifications for completion, failure, refund, and low balance.

### Admin dashboard
- Provider credentials with masked display and rotation.
- Model capabilities, pricing formulas, credit cost, margin floor, and enablement.
- Provider health, latency, failure rate, spend, and outstanding jobs.
- User lookup, restrictions, credit adjustment with reason, and audit history.
- Job inspection, retry/cancel/refund controls with permission gates.
- Invoice and payment reconciliation views.

### API boundaries
- Versioned route handlers.
- Zod validation and normalized errors.
- Idempotency keys for job creation, checkout, and administrative adjustments.
- Signed upload initiation instead of proxying large files through Next.js.
- Server-Sent Events or polling for progress; avoid unnecessary WebSocket complexity initially.

## Acceptance criteria
- No unauthorized cross-user resource access under automated tests.
- Core pages meet agreed accessibility and performance budgets.
- Large media bypasses Next.js server memory through signed uploads.
- Admin changes create immutable audit events.

---

# Phase 5 — Configurable provider and model gateway

## Objectives

Support many external services without hard-coding business logic into each UI flow.

## Adapter contract

Every adapter must expose:
- Capabilities and supported parameters.
- Input validation and normalization.
- Cost estimation before submission.
- Submit operation.
- Poll status where required.
- Webhook verification where available.
- Cancellation where supported.
- Result normalization and expiration handling.
- Error normalization and retry classification.

## Adapter types
- OpenAI-compatible text/chat adapter.
- OpenAI-compatible image adapter.
- Generic synchronous REST adapter.
- Generic asynchronous polling adapter.
- Generic signed-webhook adapter.
- Multipart upload adapter.
- Custom compiled adapter for providers whose workflows cannot be represented safely by templates.

## Admin configuration
- Base URL, endpoint path, method, auth method, headers, timeout, retries.
- Model ID and capability flags.
- Input constraints and UI schema.
- Request mapping and response mapping.
- Poll endpoint and status mapping.
- Webhook signature algorithm and secret.
- Cost formula by duration, resolution, audio, mode, or request.
- Customer credit formula and minimum margin.
- Daily/monthly spend caps and regional restrictions.

## Safety constraints
- Do not permit arbitrary executable templates.
- Use a restricted declarative mapping language.
- Block private/internal target URLs to prevent SSRF.
- Allowlist protocols and optionally domains.
- Resolve and re-check DNS to prevent rebinding.
- Redact auth headers and media URLs from logs.

## Acceptance criteria
- A new compatible provider can be added without changing the user-facing generation flow.
- Invalid mappings fail in a test console before activation.
- Provider secrets never reach client bundles or browser responses.
- SSRF, malformed response, timeout, and schema-change tests pass.

---

# Phase 6 — Generation job lifecycle

## Objectives

Make generation financially safe, retryable, observable, and recoverable.

## Canonical lifecycle

1. Validate user, entitlement, moderation, project, and inputs.
2. Resolve a versioned model/provider route.
3. Calculate estimated raw cost and customer credits.
4. Create job and reserve credits in one database transaction.
5. Enqueue with deterministic job ID.
6. Worker claims job and records attempt.
7. Submit to provider with provider idempotency key where supported.
8. Record external job ID before polling.
9. Poll or process verified webhook.
10. Download outputs before provider URLs expire.
11. Validate media and upload to MinIO.
12. Settle actual customer charge and release reservation.
13. Mark complete and notify user.
14. On terminal failure, refund according to policy and preserve evidence.

## Failure handling
- Retry only transient failures with capped exponential backoff and jitter.
- Never blindly resubmit when provider acceptance is uncertain; reconcile first.
- Separate provider failure, moderation rejection, user cancellation, timeout, malformed output, and internal failure.
- Move exhausted jobs to dead letter and alert operations.
- Recover jobs left in processing after worker restart.
- Support manual reconciliation without editing ledger history.

## Routing
- Manual model selection.
- Smart route by capability, cost, quality tier, latency, geography, and health.
- Fallback only to approved equivalent models.
- Obtain user consent or refund price difference when fallback materially changes output/cost.

## Acceptance criteria
- Worker restarts do not lose or double-charge jobs.
- Duplicate callbacks do not duplicate outputs or ledger entries.
- Provider outage automatically stops new routing when thresholds are exceeded.
- Every state transition appears in an auditable event timeline.

---

# Phase 7 — Credits, payments, plans, and invoices

## Objectives

Implement defensible monetization without allowing compute costs to exceed collected revenue.

## Credit ledger
- Separate purchased, subscription, promotional, and refunded credit sources if expiry differs.
- Reservation records link to job and estimated charge.
- Settlement records link to actual configuration snapshot.
- Refunds reference original entries; never delete or modify history.
- Administrative adjustments require reason, permission, and audit event.
- Prevent negative spendable balance under concurrency.

## Payments
- Support Indian gateway first; add international gateway through a normalized payment interface.
- Verify signatures, event IDs, currency, amount, and account ownership.
- Treat browser redirects as informational; only verified server events finalize payment.
- Use idempotent order creation and event processing.
- Reconcile paid orders missing application fulfillment.
- Handle chargebacks by restricting consumed balances according to policy.

## Plans
- Free tier with explicit limits.
- Creator/Pro/Agency entitlements independent of generation credits.
- Credit top-ups.
- One-project or one-ad passes.
- BYOK plan where customers pay provider costs and platform charges for workflow.
- Version plans so existing subscriptions retain agreed terms.

## Invoices
- Immutable sequential invoice number generated transactionally.
- Seller/customer details, line items, currency, tax, payment reference, status.
- Generate PDF asynchronously and store permanently in MinIO.
- Never regenerate historical invoice values from mutable plan data.
- Support cancellation/credit-note records without deleting invoices.

## Acceptance criteria
- Payment retries and duplicate events are harmless.
- Subscription renewal, cancellation, expiry, and entitlement changes are tested.
- Invoice totals match payment and ledger records exactly.
- Gross margin guard blocks model activation/pricing that violates configured floor.

---

# Phase 8 — Upload and asset pipeline

## Objectives

Accept large media safely and retain only what is needed.

## Tasks
- Initiate multipart signed MinIO uploads with ownership-scoped keys.
- Enforce declared size/type before issuing upload permissions.
- Finalize upload only after object exists and checksum/size match.
- Inspect magic bytes rather than trusting extension or browser MIME.
- Probe media with strict time and resource limits.
- Reject decompression bombs, abnormal dimensions, excessive duration, unsupported codecs, and polyglot files.
- Optionally integrate malware scanning before processing.
- Generate thumbnails/proxies in worker jobs.
- Record asset lineage from input to derivative to final export.
- Use private buckets; all downloads use short-lived signed URLs or authorized proxy endpoints.
- Implement explicit retention classes: temporary, project, invoice, legal hold.

## Acceptance criteria
- Unauthorized users cannot access objects by guessing keys.
- Interrupted multipart uploads are cleaned automatically.
- Invalid media never reaches FFmpeg/native processing queues.
- Asset deletion removes permitted derivatives and storage objects with an audit record.

---

# Phase 9 — Media worker and free tools

## Objectives

Deliver useful local/server media operations with safe, predictable resource use.

## Initial operations
- Image watermark removal for explicitly supported profiles.
- Video watermark removal for explicitly supported profiles.
- Join clips with codec-aware fast path and normalized re-encode fallback.
- Trim, crop, resize, rotate, compress, convert, change frame rate, and remove/extract audio.
- Create thumbnails, contact sheets, GIFs, and final frames.
- Add subtitles, logo, text, CTA, background audio, and volume normalization.
- Export 9:16, 16:9, and 1:1 variants.

## Execution safety
- Build FFmpeg arguments as arrays; never interpolate untrusted shell text.
- Create one isolated temporary directory per attempt.
- Set CPU, memory, disk, duration, and output-size limits.
- Use process groups for cancellation and timeout termination.
- Parse progress output and publish throttled progress events.
- Verify output with FFprobe: duration, streams, dimensions, frame rate, codec, and file integrity.
- Store a processing manifest containing command intent, versions, input/output checksums, and timings without secrets.
- Remove temporary files on success, failure, cancellation, and worker startup recovery.

## Smart joiner progression
- V1: ordering, trim, normalize, simple transitions, audio crossfade.
- V2: scene boundary scoring, color/exposure matching, motion-aware cut suggestions.
- V3: optical-flow bridge and paid generative transition integration.

## Acceptance criteria
- Media fuzz and malformed-file tests do not crash or escape the worker.
- Cancellation releases resources promptly.
- Output validation catches truncated or silent/corrupted results.
- Jobs can retry from source assets without depending on local files.

---

# Phase 10 — Product advertisement workflow

## Objectives

Convert model access into an outcome customers will pay for.

## Workflow
- Collect product images, logo, exact product text, benefits, price, CTA, audience, language, and style.
- Create a product identity profile with locked colors, packaging shape, logo, and prohibited changes.
- Generate concepts and storyboard with user approval points.
- Select model per scene based on cost and capability.
- Generate drafts, score outputs, and allow selective regeneration.
- Assemble scenes, normalize audio/color, add captions, branding, and CTA.
- Export platform-specific formats and retain editable project structure.

## Controls
- Do not invent legal, certification, medical, environmental, or pricing claims.
- Require user confirmation for final copy.
- Preserve reference assets and prompt/version lineage.
- Show expected credit cost before each generation batch.
- Support draft-quality models before premium reruns.

## Acceptance criteria
- User can move from product assets to a complete short advertisement without leaving the platform.
- Selective regeneration does not charge or rerender unaffected scenes.
- Final exports match approved copy and brand kit.

---

# Phase 11 — System worker

## Objectives

Centralize lightweight asynchronous operations and scheduled maintenance.

## Tasks
- Transactional email queue, templates, localization, delivery status, retries, and suppression.
- Invoice PDF generation with deterministic historical data.
- Temporary upload, orphaned multipart, expired output, and abandoned project cleanup.
- Stuck-job detection based on heartbeats and provider state.
- Provider health checks and circuit-breaker state updates.
- Subscription and promotional credit expiry jobs.
- Webhook retry and dead-letter processing.
- Backup trigger/reporting and restore-test reminders.
- Notification fanout for completion, failure, refund, and security events.

## Rules
- Every scheduler uses distributed locks and bounded execution.
- Every cleanup action is recorded and retryable.
- Notifications never determine business truth; they reflect committed database state.

## Acceptance criteria
- Running two system workers does not duplicate scheduled effects.
- Cleanup never deletes active, invoiced, or legally retained objects.
- Failed emails do not fail the underlying completed generation.

---

# Phase 12 — Security, privacy, and abuse resistance

## Threat areas
- Account takeover and session theft.
- Free-credit farming and payment fraud.
- Provider key theft.
- SSRF through configurable URLs.
- Malicious media and command injection.
- Cross-tenant asset access.
- Duplicate jobs and credit races.
- Deepfake, fraud, and non-consensual media abuse.
- Data leakage through logs, analytics, signed URLs, or backups.

## Controls
- Strong cookie/session settings, CSRF defense, email verification, rate limits, and optional MFA.
- Turnstile/CAPTCHA and device/IP velocity controls on high-risk actions.
- Encrypted provider credentials with rotation and least-privilege admin access.
- URL allowlisting, DNS/IP validation, egress policy, and metadata-service blocking.
- Strict upload validation and sandboxed processing.
- Authorization checks at application and storage-signing layers.
- Database transactions and unique constraints for financial/job idempotency.
- Prompt/input/output moderation and manual review tools.
- Structured log redaction and limited retention.
- Signed URL expiry appropriate to operation.
- Security headers, CSP, HSTS in production, and dependency patch policy.

## Acceptance criteria
- Threat model reviewed before beta.
- Penetration tests cover IDOR, SSRF, webhook forgery, upload attacks, and credit races.
- Secrets do not appear in source, client bundles, logs, error trackers, or backups.

---

# Phase 13 — Observability and operations

## Metrics
- Request rate, latency, status, and route.
- Queue depth, wait time, active jobs, retries, failures, dead letters.
- Provider latency, success rate, moderation rate, spend, and outstanding jobs.
- Credits reserved/settled/refunded and margin per model.
- Media processing duration, CPU time, output size, and failure reason.
- Storage growth, cleanup lag, database connections, Redis memory, and disk capacity.

## Logging
- JSON logs with request/job/attempt/user/workspace correlation IDs.
- Redact tokens, keys, cookies, prompts where sensitive, and signed URLs.
- Log normalized errors and provider request IDs, not raw credentials/bodies.

## Alerts
- Payment webhook failures.
- Credit ledger invariant violation.
- Provider spend anomaly or margin below floor.
- Queue backlog and stuck jobs.
- Database/Redis/MinIO unavailable.
- Disk/storage capacity threshold.
- Elevated media failures or moderation abuse.
- Backup failure or overdue restore test.

## Runbooks
- Provider outage and fallback.
- Stuck/unknown provider job reconciliation.
- Payment completed but credits missing.
- Suspected key compromise.
- Database restore.
- MinIO recovery.
- Queue drain and worker rollback.
- Abuse incident and account restriction.

## Acceptance criteria
- Staging failure drills trigger the expected alerts.
- Operators can identify a failed generation and its financial outcome from one job ID.
- Backup restore and application rollback are rehearsed.

---

# Phase 14 — Testing strategy

## Unit tests
- Pricing formulas, credit reservation/settlement, state machines, mappings, validators, and retention decisions.

## Integration tests
- PostgreSQL transactions and concurrency.
- Redis/BullMQ retries, deduplication, locks, and dead letters.
- MinIO multipart upload, signed URLs, lifecycle scripts, and deletion.
- Payment and provider webhook verification.
- FFmpeg/FFprobe processing against controlled fixtures.

## Contract tests
- Recorded provider fixtures for success, moderation, timeout, malformed response, expired URL, duplicate callback, and schema variation.
- Adapter test suite required for every provider before activation.

## End-to-end tests
- Register, buy credits, upload, generate, complete, download, invoice.
- Provider failure and automatic refund.
- User cancellation at each state.
- Admin disables a failing model.
- Cross-user access attempts.
- Project deletion and retention cleanup.

## Non-functional tests
- Load test job submission and progress endpoints.
- Queue soak tests with worker restart.
- Large media and resource exhaustion tests.
- Accessibility and mobile browser testing.
- SEO rendering and crawl validation.
- Disaster recovery exercise.

## Coverage policy
- Critical financial and authorization modules require branch coverage targets and mutation testing where practical.
- Overall percentage alone is not accepted as proof of correctness.
- Every production incident must add a regression test.

---

# Phase 15 — Deployment and environments

## Environments
- Local: Compose dependencies, application processes run separately.
- Staging: production-like Linux deployment, sandbox payment/provider keys, private access where possible.
- Production: isolated network, TLS, firewall, off-site backups, controlled deployment, and least privilege.

## Build and release
- Immutable application images/artifacts with commit SHA.
- Database migration job before application rollout with compatibility rules.
- Rolling or blue/green deployment for web and workers.
- Separate worker concurrency per queue and resource profile.
- Versioned media binaries and provider adapters.
- Rollback must not require reversing already-applied destructive migrations.

## Production infrastructure additions
- Reverse proxy/CDN/WAF.
- Managed TLS and DNS.
- Off-site encrypted backups.
- Central logs/metrics and alert delivery.
- Secrets manager or encrypted deployment secrets.
- Separate media worker nodes, optionally GPU-enabled.

## Acceptance criteria
- Staging passes full release checklist.
- Rollback and restore drills complete successfully.
- Production keys, domains, webhooks, and spend caps are verified before traffic.

---

# Phase 16 — Launch readiness checklist

## Product
- All advertised workflows work on supported files/models.
- Limits, costs, retention, and refund behavior are visible before purchase/generation.
- Unsupported cases fail clearly without charging.

## Financial
- Live gateway reconciliation tested.
- Margin and spending alerts enabled.
- Invoice numbering and PDF retrieval validated.
- Refund and chargeback procedures documented.

## Security
- No critical/high unresolved findings.
- Provider keys rotated from development values.
- Public ports minimized; PostgreSQL/Redis/MinIO are not internet-exposed.
- Abuse reporting and account restriction operational.

## Reliability
- Backups successful and restore tested.
- Provider outage, worker crash, and duplicate webhook drills passed.
- Queue dead-letter and manual reconciliation interfaces ready.

## Support
- User-facing status, FAQ, privacy, terms, refund policy, and supported-formats pages published.
- Support staff can trace jobs, payments, ledger entries, and outputs without seeing secrets.

---

# Definition of done for every feature

A feature is complete only when:

1. Requirements and non-goals are documented.
2. Authorization and abuse cases are defined.
3. Database changes are migrated and reversible/compatible.
4. API and event contracts are versioned and validated.
5. Success, failure, timeout, retry, cancellation, and duplicate-delivery paths exist.
6. Financial impact and refund behavior are defined.
7. Logs, metrics, and alerts are present where operationally relevant.
8. Unit/integration/end-to-end tests cover critical paths.
9. UI is responsive, accessible, and provides actionable errors.
10. Retention, deletion, and privacy effects are implemented.
11. Documentation and local AGENTS guidance are updated.
12. Staging acceptance criteria pass with no unresolved critical defects.

---

# Recommended implementation order

| Order | Deliverable | Dependency |
|---:|---|---|
| 1 | Monorepo, CI, typed config | None |
| 2 | Compose dependencies and scripts | None |
| 3 | Database schema and migrations | 1–2 |
| 4 | Auth, projects, assets, admin shell | 3 |
| 5 | Credit ledger and payment sandbox | 3–4 |
| 6 | Provider registry and adapter SDK | 3–4 |
| 7 | Generation worker lifecycle | 5–6 |
| 8 | Signed upload and asset pipeline | 3–4 |
| 9 | Media worker and free tools | 8 |
| 10 | User generation UI and history | 7–9 |
| 11 | Invoice, email, cleanup system worker | 5, 8 |
| 12 | Product advertisement workflow | 7–10 |
| 13 | Security/load/DR hardening | All core paths |
| 14 | Staging, beta, production launch | All gates passed |

# Final outcome

At completion, ISS will have a clean infrastructure stack, four independently scalable application boundaries, financially safe AI generation, robust media processing, complete auditability, and a clear path from free traffic tools to high-value paid advertisement and video workflows.
