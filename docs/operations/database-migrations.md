# Database migration and rollback procedure

Database migrations are forward-only, versioned artifacts under
`packages/db/prisma/migrations`. Run them with the dedicated migration role:

```sh
./infrastructure/scripts/generate-app-env.sh
corepack pnpm db:migrate
corepack pnpm db:seed
```

Before a production migration, take and verify PostgreSQL and MinIO backups,
record the deployed application revision, and run the migration against a
restored staging copy. Schema changes must remain compatible with the prior
application revision for the duration of a rolling deployment.

## Rollback

Prisma does not execute down migrations. If validation fails before traffic is
enabled, restore the pre-migration database backup and deploy the prior
application revision. If authoritative writes occurred after migration, do not
restore over them: disable affected writes, ship a reviewed compensating forward
migration, reconcile new records, and then restore service. Record row counts and
checksums before and after either path.

The Stage 3 completion migration only adds entities, indexes and constraints and
converts workspace role strings to an enum with an explicit data-preserving
mapping. Its safe rollback boundary is therefore the backup taken immediately
before `20260712210000_stage3_domain_completion`; dropping the new tables after
they receive writes would lose authoritative data and is prohibited.

The historically named `20260712180000_stage4_domain_expansion` migration is a
Stage 3 schema dependency. It renames `Provider.config` to `legacyConfig` rather
than dropping it. Provider owners must migrate each legacy value into normalized
fields before a later reviewed migration may remove that compatibility column.

Exact restore drill commands are:

```sh
./infrastructure/scripts/backup-postgres.sh
./infrastructure/scripts/restore-postgres.sh infrastructure/backups/<timestamp>.dump
corepack pnpm db:migrate
corepack pnpm test -- tests/integration/stage3-schema.test.ts
```

The platform owner runs the drill; the database owner compares
`_prisma_migrations`, seeded plan codes, ledger row counts and required indexes.
The application owner confirms the previous revision can read the restored
database. The 2026-07-12 clean-database drill applied all migrations to
`iss_stage3_verify`, seeded twice, passed the focused schema tests and dropped
the disposable database. The restore drill then migrated and seeded
`iss_stage3_restore_verify`, inserted an audit-log restore marker, created a
custom-format `pg_dump`, destroyed and recreated the database, restored it with
`pg_restore`, and verified both the marker and all ten completed migrations
before dropping the disposable database. Result: pass.

Mutable financial lifecycle records (`CreditGrant`, `Invoice`, and `CreditNote`)
carry `updatedAt` timestamps. `CreditLedger` remains database-enforced
append-only, so balance history cannot be rewritten or deleted.

## Deletion and retention policy

| Entities | Mode | Retention, cascade, owner and recovery |
| --- | --- | --- |
| `User`, `Account`, `Session`, `Verification`, `ApiKey` | Hard-delete sessions/tokens; privacy workflow handles users after legal-hold review | Auth owner; dependent personal rows follow declared FKs; recovery requires approved restore. |
| `Workspace`, `WorkspaceMember`, `WorkspaceInvitation`, `SecurityRole`, `SecurityPermission`, `RolePermission` | Audited hard delete only | Auth owner; membership/invitation joins cascade; seeded roles are reconciled. |
| `Project`, `Asset`, `Folder`, `Product`, `Character`, `Voice` | Soft delete first (`trashedAt`, `deletedAt` or status), purge after 30 days | Product/storage owners; legal hold blocks purge; objects purge only after database commit. |
| `Collection`, `BrandKit`, `Template`, `TemplateVersion`, `AssetVersion`, `AssetTag` | Hard delete only when no authoritative parent depends on the row | Product owner; versions cascade only after retention approval. |
| `Provider`, `ProviderModel`, `ModelCapability`, `ModelPricingRule` | Disable or end-date; retain referenced history | Provider owner; credentials rotate independently and historical configuration remains queryable. |
| `Job`, `JobAttempt`, `QueueEvent`, `ProviderWebhook`, `UploadSession` | Retain 90 days, then hard-delete after output and financial reconciliation | Operations owner; PostgreSQL rows remain authoritative until purge. |
| `CreditLedger`, `CreditReservation`, `CreditGrant`, `Subscription`, `SubscriptionPlan`, `Payment`, `Refund`, `Invoice`, `CreditNote`, `ProjectPass` | Append or end-date; never delete financial history | Billing owner; retain seven years; legal hold overrides archival. |
| `PolicyVersion`, `PolicyAcceptance`, `AuditLog`, `ModerationCase`, `AbuseReport`, `AbuseEvent` | Append-only governance history; retire policy versions | Security/privacy owner; retain at least seven years or longer legal hold. |
| `SupportTicket`, `SupportMessage`, `Comment`, `ReviewLink`, `Notification` | Revoke links immediately; privacy-purge content after 24 months | Support owner; preserve non-personal aggregate evidence. |
| `FeatureFlag`, `Coupon`, `Referral`, `Affiliate`, `Campaign`, `Banner`, `CmsPage`, `BlogPost`, `Faq`, `Changelog`, `Announcement`, `AnalyticsEvent`, `WatermarkSample` | Disable/unpublish first; purge unreferenced drafts after 90 days | Growth/content owner; archive published or financially referenced records. |

## Clean-database verification

Use a disposable database, apply every migration with `db:migrate`, run
`db:seed`, execute the full test suite, and restore the pre-migration backup into
a second disposable database. Confirm the schema migration table, seed records,
required indexes and representative row counts before approving the gate.
