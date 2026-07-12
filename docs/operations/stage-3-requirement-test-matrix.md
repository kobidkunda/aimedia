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
| Rollback and recovery | PostgreSQL backup/restore and compensating-forward procedure | Recorded disposable restore drill; production drill remains a gate item |
| Deletion and retention | Per-entity deletion table and legal-hold rules | Documentation review; privacy workflow tests belong to Stage 3 section 4.5 |

This matrix covers sections 4.1 and 4.2 only. Authentication lifecycle,
authorization matrix, privacy export/deletion and the complete Stage 3 gate remain
separate unchecked workstreams.
