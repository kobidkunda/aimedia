# Data, API, Jobs, and Storage Implementation Plan

## 1. Existing schema strategy

The repository already contains extensive Prisma models, including User, Session, Project, Asset, AssetVersion, UploadSession, Provider, ProviderModel, Job, QueueOutbox, QueueEvent, CreditLedger, Subscription, Payment, Invoice, Workspace, WorkspaceMember, WorkspaceInvitation, BrandKit, Template, SupportTicket, SupportMessage, Notification, FeatureFlag, Product, Character, Voice, JobAttempt, CreditReservation, PolicyVersion, and PolicyAcceptance.

Do not create parallel duplicate models. Add fields, indexes, constraints, and state transitions through reviewed migrations.

## 2. Required data corrections

### Job

- immutable `actorId`, `workspaceId`, and `billingAccountId`;
- typed operation/capability;
- schema-backed `idempotencyKey` with scoped unique constraint;
- progress/stage and cancellation request timestamp;
- deadline/heartbeat/provider request ID;
- one-to-many input and output asset relations;
- safe error code and redacted detail;
- exact estimated/final cost.

### Credit account/reservation

- one account for the chosen personal/workspace billing owner;
- available and reserved balances with serialized mutation;
- reservation unique per job;
- states `PENDING`, `SETTLED`, `RELEASED`, `EXPIRED`;
- ledger references and DB checks preventing contradictory terminal states.

### Upload/asset

- explicit upload lifecycle;
- original filename/display name;
- expected and actual MIME/size/checksum;
- bucket/key/storage class;
- quarantine/scan metadata;
- thumbnail/poster relation/key;
- origin, operation, source lineage, job relation;
- soft-delete and deletion workflow metadata.

### Workspace/invitation

- active workspace persistence strategy;
- invitation token hash, role, inviter, expiry, status;
- ownership-transfer and seat invariants;
- selected billing account owner.

## 3. API standards

Every route uses:

- shared Zod request/query/path schema;
- authenticated identity resolution;
- active workspace and capability checks;
- server-side entitlement/quota checks;
- unified error envelope and correlation ID;
- bounded pagination;
- idempotency for mutating commands where required;
- audit events for sensitive changes;
- integration tests for success, validation, unauthenticated, unauthorized, cross-workspace, rate-limited, and retry behavior.

## 4. Release 1 API surface

### Account

- `POST /api/account/onboarding`
- `GET/PATCH /api/account/profile`
- `POST /api/account/change-password`
- `POST /api/account/change-email`
- `GET/DELETE /api/account/sessions`
- `POST /api/account/logout`
- `GET /api/account/export`
- `DELETE /api/account`

### Workspaces

- `GET/POST /api/workspaces`
- `GET/PATCH/DELETE /api/workspaces/:id`
- `POST /api/workspaces/:id/activate`
- invitation and member CRUD/acceptance routes

### Projects

- list/create/detail/update;
- archive/unarchive, trash/restore, permanent delete;
- activity.

### Uploads/assets

- upload init/complete/status;
- asset list/detail/update/trash/restore/permanent-delete/download;
- versions/restore;
- folders/tags/bulk actions.

### Catalog/jobs

- safe model catalog by capability;
- job create/list/detail/events/cancel/retry.

### Billing

- summary/usage/ledger/plans/mock-checkout/subscription/invoices/download.

### Notifications/support

- notification list/read/preferences;
- ticket and message routes.

## 5. Job state machine

Allowed example transitions:

- `QUEUED -> RUNNING`
- `QUEUED -> CANCELLED`
- `RUNNING -> SUCCEEDED`
- `RUNNING -> FAILED`
- `RUNNING -> CANCELLED`
- `FAILED -> QUEUED` only through explicit retry creating a new attempt or replacement job according to policy.

No generic API accepts arbitrary status strings.

## 6. Upload finalization

1. authorize project and quota;
2. create UploadSession and safe key;
3. issue signed PUT;
4. complete command HEAD-checks object;
5. worker sniffs MIME, extracts metadata, checks safety, computes checksum;
6. promote object;
7. create Asset + initial AssetVersion + thumbnail/poster;
8. mark session complete;
9. reconciliation handles abandonment/orphans.

## 7. Output ingestion saga

1. provider returns output descriptor;
2. stream to quarantine with byte/time/redirect limits;
3. validate HTTP, MIME, checksum, dimensions/duration;
4. generate metadata and thumbnail/poster;
5. upload/promote permanent objects;
6. commit asset/version/lineage/job output atomically as far as possible;
7. settle reservation;
8. emit notification/activity;
9. retry/reconcile safely if interruption occurs at any boundary.
