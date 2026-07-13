# AI Media Platform — Final Production Completion Pack

**Status:** authoritative implementation package  
**Prepared from:** uploaded repository, previous static audit, uploaded 10-stage plan, and requirements preserved from the conversation  
**Repository convention:** `applications/*` and `packages/*` (not `apps/*`)  
**Product boundary:** AI results are mocked; the complete platform around them must be real.

## Final objective

Deliver a production-safe AI media platform in which a user can reliably:

1. register, verify, sign in, onboard, recover access, and manage sessions;
2. create or select a workspace and project;
3. upload an image/video/audio file into real MinIO storage;
4. generate an image through a deterministic mock AI provider;
5. remove an image background through the mock provider;
6. remove a visible watermark through the mock provider after ownership/permission attestation;
7. run selected non-AI image/video operations with Sharp/FFmpeg;
8. receive durable, versioned assets with previews and downloads;
9. spend exactly the correct number of credits once;
10. manage assets, projects, billing, notifications, and support;
11. allow administrators to operate providers, models, jobs, users, workspaces, billing, safety, queues, storage, and support without database intervention.

## Repository facts used by this plan

- Next.js page files found: **37**.
- API route files found: **21**.
- Prisma models found: **71**.
- Existing foundations include Better Auth, Prisma/PostgreSQL, Redis/BullMQ, MinIO/S3 helpers, generation/media/system workers, provider adapters, billing primitives, authorization primitives, and unit/integration tests.
- The implemented route count is far below the hundreds of routes listed in `docs/pages/userpages.md` and `docs/pages/adminpages.md`; those documents are a product backlog, not proof of completion.

## Authority order

When documents conflict, follow this order:

1. `00-START-HERE.md`
2. `01-FINAL-GAP-AUDIT.md`
3. architecture and domain plans in this package
4. `12-MASTER-TODOS.md`
5. stage plans and stage TODOs
6. reference material under `reference/`

The reference folder preserves source material for traceability, but it is **not** the implementation authority.

## Required implementation order

1. freeze/hide incomplete scope;
2. fix authorization, provider exposure, billing, idempotency, and job state;
3. complete account/workspace/project foundations;
4. complete real upload/storage/asset lifecycle;
5. complete the mock provider contract;
6. complete job attempts, cancellation, retries, output ingestion, and credits;
7. ship image generation;
8. ship background and visible-watermark removal;
9. ship selected local Sharp/FFmpeg tools;
10. complete billing, invoices, notifications, support, and administration;
11. integrate an editor only through the isolated adapter described in `08-OPENCUT-EDITOR-INTEGRATION.md`;
12. pass all production release gates.

## What “100% complete” means

A route is not complete merely because it renders. A released feature must have:

- real persistence and storage behavior;
- server-side authorization and validation;
- all visible controls connected;
- loading, empty, validation, permission, failure, retry, cancellation, and success states;
- audit/activity/notification behavior where applicable;
- unit, integration, contract, browser, accessibility, and security tests appropriate to the feature;
- observability and operational recovery;
- accepted release-gate evidence.

## Package map

- `01-FINAL-GAP-AUDIT.md` — audited gaps and production blockers.
- `02-RELEASE-SCOPE-AND-ROADMAP.md` — release boundaries and later modules.
- `03-TARGET-ARCHITECTURE.md` — target runtime, data, queue, asset, and trust boundaries.
- `04-USER-PANEL-100-PERCENT-SPEC.md` — complete user-panel behavior.
- `05-MOCK-AI-API-SPECIFICATION.md` — deterministic provider contract and failures.
- `06-DATA-API-JOBS-STORAGE-PLAN.md` — schema, APIs, job orchestration, uploads, assets.
- `07-WORKERS-MEDIA-AND-OUTPUT-INGESTION.md` — generation/media/system worker implementation.
- `08-OPENCUT-EDITOR-INTEGRATION.md` — safe OpenCut adoption without contaminating the core.
- `09-ADMIN-BILLING-SECURITY-OPERATIONS.md` — administration and production controls.
- `10-TESTING-CI-CD-AND-RELEASE-GATES.md` — proof required before launch.
- `11-FILE-BY-FILE-CHANGE-MAP.md` — exact repository targets.
- `12-MASTER-TODOS.md` — authoritative checklist.
- `13-DEFINITION-OF-DONE.md` — completion standard.
- `14-RISK-REGISTER.md` — principal technical/product risks.
- `AGENTS.md` — instructions for an implementation agent.
- `stages/` — staged execution files.
- `machine-readable/` — CSV/JSON task and traceability files.
