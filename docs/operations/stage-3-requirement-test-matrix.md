# Stage 3 requirement-to-test matrix

| Requirement | Authoritative implementation | Verification |
| --- | --- | --- |
| Auth and tenancy entities | Prisma models for user/account/session/verification/workspace/member/role/permission/invitation | `stage3-schema.test.ts` model inventory; `auth.test.ts` tenancy guards |
| Product entities | Project, asset/version, folder, collection, brand kit, product, character, voice, template/version | Model inventory and representative relation persistence test |
| Provider and job entities | Provider/model/capability/pricing, job/attempt/queue event/webhook | Model inventory, relation persistence, queue query plan |
| Financial entities | Plans/subscriptions/grants/append-only ledger/reservations/payments/refunds/invoices/credit notes | Model inventory, database checks, immutable trigger and reconciliation query plan |
| Governance entities | Policy versions/acceptances, moderation, abuse, support and audit | Model inventory, normalized consent migration and FK tests |
| Duplicate/orphan rejection | Unique email and explicit foreign keys | Negative database-boundary tests |
| Invalid balances and lifecycle transitions | SQL check constraints and enums | Negative ledger, reservation, grant, subscription, attempt and pricing tests |
| Ownership, queue, reconciliation and reporting indexes | Prisma indexes plus migration SQL | Index inventory and representative `EXPLAIN` assertions |
| Development seed | Transactional upsert plus complete role-permission reconciliation | Repeated seed and stale-permission removal test |
| Migration safety | Versioned SQL, fail-closed role conversion, least-privilege migration URL | Clean-database migration/seed drill and invalid-role preflight test |
| Database-backed role capabilities | `SecurityRole`, `SecurityPermission`, `SecurityRolePermission`; six seeded roles in `packages/db/prisma/seed.ts` (`e07fcb6`, `63f35ae`) | `tests/integration/stage3-authorization.test.ts`; clean disposable database drill: 11 migrations, 6 roles, 6 authorization versions at `1`, 12/12 tests passed |
| Workspace capability enforcement and cache freshness | `packages/auth/src/workspace-authorization.ts`, `packages/auth/src/authorization-cache.ts` (`63f35ae`, `2fae87e`) | `tests/unit/authorization.test.ts`; full repository test gate: 18 files and 134 tests passed |
| Resource and tenant isolation | `packages/auth/src/resource-authorization.ts` (`364aaf5`, `131df11`); web route enforcement (`78df3ef`, `9df1277`, `9e54546`, `8790f34`) | `tests/integration/stage3-authorization.test.ts`, `tests/api/routes.test.ts`: missing, foreign-tenant and capability-denied resources use the same public result |
| Queued-work authorization | Authorization provenance in job contracts and generation/media worker checks (`e9ae377`, `bf4e425`) | `tests/unit/worker-authorization.test.ts`; worker denial events and workspace-context mismatch coverage |
| Permission administration | Transactional permission replacement, version bump, immutable audit insertion and cache invalidation in `packages/auth/src/permission-administration.ts`; admin routes (`b148e7d`, `d00b8c9`) | `tests/integration/stage3-authorization.test.ts`, `tests/api/routes.test.ts`: rollback, audit, immediate authorization and invalidation-failure behavior |
| Rollback and recovery | PostgreSQL backup/restore and compensating-forward procedure | Recorded disposable restore drill; production drill remains a gate item |
| Deletion and retention | Per-entity deletion table and legal-hold rules | Documentation review; privacy workflow tests belong to Stage 3 section 4.5 |

The authorization slice is verified by the clean drill and repository gates recorded
on 2026-07-12. Independent security review remains pending. Authentication lifecycle,
privacy export/deletion and the complete Stage 3 gate remain separate unchecked
workstreams.
