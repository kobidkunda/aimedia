# Requirements Register

Stage 1 freezes the initial production scope and maps every requirement to an owner, stage, risk, acceptance criterion and test evidence. Owner names are durable role owners until individual tickets are assigned.

| ID | Requirement | Release | Owner | Stage | Dependencies | Risk | Acceptance Criteria | Required Evidence |
|---|---|---|---|---:|---|---|---|---|
| REQ-PUB-001 | Public pages explain supported tools, pricing, policies, and support paths. | MVP | Web | 4 | Scope, policies | Medium | Pages render from Next.js with SEO metadata and accessible navigation. | Route tests, visual/a11y evidence |
| REQ-USER-001 | Users can create accounts, manage sessions, projects, assets, jobs, billing, security, privacy, notifications, and support. | MVP | Web/Auth | 3,4,8 | DB, auth, RBAC | High | Backend enforces identity, ownership and tenant isolation for every page and API. | Auth, RBAC, E2E tests |
| REQ-ADMIN-001 | Admin users can operate providers, jobs, billing, moderation, support, CMS, analytics, incidents and system health with role-based permissions. | Initial production | Admin/Ops | 9 | RBAC, audit, metrics | High | Every sensitive admin action has authorization, reason capture and audit logging. | Admin permission matrix, audit tests |
| REQ-FREE-001 | Free tools support background removal, upscale, transcode, smart join and visible watermark workflow gates with limits. | MVP | Media | 7,8 | Storage, media worker, policy | High | Free tools validate uploads, enforce rate limits and store durable state in PostgreSQL/MinIO. | Upload, media, abuse tests |
| REQ-GEN-001 | Paid generation submits jobs through normalized provider adapters and BullMQ workers. | MVP | AI Platform | 5 | Provider registry, queue, credits | High | HTTP requests enqueue work; workers handle submit, poll/webhook, timeout, retry and finalize. | Adapter contract, queue integration tests |
| REQ-BILL-001 | Credits, subscriptions, payments, refunds, invoices and reconciliation are financially auditable. | MVP | Finance | 6 | DB schema, payment provider | Critical | Credits are granted only after verified settlement and every mutation has immutable ledger entries. | Ledger invariants, webhook tests |
| REQ-PROJ-001 | Projects persist assets, generations, exports, versions, favorites, tags, collections and activity. | MVP | Product | 3,7,8 | DB, storage | High | Users can create, search, restore and export project assets under ownership checks. | Project API and E2E tests |
| REQ-ASSET-001 | Media assets are uploaded directly to private object storage and finalized only after verification. | MVP | Media | 7 | MinIO, signed URL service | High | Malformed, oversized, renamed executable and interrupted uploads are rejected or quarantined. | Upload validation tests |
| REQ-JOB-001 | Jobs are idempotent, observable, cancellable, retry-safe and recoverable after restart. | MVP | Workers | 5,7,10 | Queue, DB, metrics | High | Duplicate callbacks and retry-sensitive operations do not double-charge or corrupt state. | Worker recovery tests |
| REQ-MOD-001 | Moderation covers prompts, uploads, outputs, abuse reports, appeals and evidence preservation. | Initial production | Trust & Safety | 3,5,7,9 | Policies, admin | High | Unsafe content is blocked or queued with audit trails and appeal workflows. | Moderation tests |
| REQ-ANALYTICS-001 | Product and operational analytics expose revenue, model usage, failures, queue delay, storage and conversion metrics. | Growth | Ops | 9,10 | Metrics, DB | Medium | Dashboards use durable events and do not expose secrets or customer data unnecessarily. | Dashboard and metrics tests |
| REQ-SUPPORT-001 | Support tickets link to users, projects, jobs, payments, audit records, attachments and SLA status. | Initial production | Support | 9 | Auth, admin, storage | Medium | Support actions are permissioned, logged and recoverable. | Support workflow tests |
| REQ-OPS-001 | Infrastructure and deployment are reproducible, observable, backed up and rollback-capable. | MVP | Platform | 2,10 | Stage 1 baseline | Critical | Clean checkout can validate, deploy, restore and roll back with recorded evidence. | Compose, backup, CI evidence |

## Non-goals for First Production Release

- Consumer-account automation, browser scraping, or unsupported provider terms.
- Supabase or hosted database-specific features.
- Invisible provenance removal or claims that unsupported watermark types can be removed.
- Accounting-suite synchronization; invoices remain internal PDFs.
- Microservice decomposition beyond web and worker process boundaries.
- Public object buckets or direct browser access to provider credentials.
