# Stage 3 Review Evidence

> Gate reopened on 2026-07-12 after an independent evidence audit found that
> required domain entities, authentication lifecycle coverage, privacy workflows,
> rollback tests, and query-plan evidence were not present. The legacy implementation
> notes and superseded gate below describe the earlier attempt; they are not current
> sign-off. Current authorization evidence begins at **Current authorization evidence**.

## Legacy implementation notes (historical)

## Owner and Reviewers

- Stage owner: Database and auth owner.
- Independent reviewer: Security and governance reviewer.
- Next-stage owner: Core Domain business logic owner.
- Target completion date: 2026-07-12.

## Affected Files

- Database Models and Schema: `packages/db/prisma/schema.prisma`.
- Auth Configuration and Guards: `packages/auth/src/index.ts`.
- Tests: `tests/unit/auth.test.ts`.
- Operations and Bootstrap: `infrastructure/scripts/bootstrap.sh`, `infrastructure/scripts/generate-app-env.sh`, `infrastructure/scripts/sync-postgres-roles.sh`.

## Important Decisions

- Implemented workspace tenancy data structures (`Workspace`, `WorkspaceMember`, `WorkspaceInvitation`) and context permissions.
- Configured Better Auth using `prismaAdapter` with the PostgreSQL database, enabling Email/Password login, session limits/expiry (7 days), and rate limits stored in Redis.
- Stored active sessions in Redis using custom storage integration with `ioredis`.
- Restructured access checks into isolated, reusable guards (`requireWorkspaceMember`, `verifyProjectAccess`, `verifyAssetAccess`). These guards prevent Insecure Direct Object References (IDORs) by checking resource ownership as well as workspace-level and project-level user roles.

## Risks and Mitigations

- Mutable credit balances without a ledger: The schema protects this contract by enforcing single credit adjustment transactions and storing the immutable `CreditLedger` history.
- Missing tenant filters: Workspace roles and ownership checks verify the tenancy context before returning database results.
- Role checks only in UI: Role validation logic is embedded in the reusable backend guards (`hasRole`, `requireRole`, `requireWorkspaceMember`), guaranteeing server-side enforcement.

## Rollback

- Schema structural changes are backward-compatible. Database rollback can be triggered by reverting the Prisma migrations manually or running the migration rollback command to the previous state.

## Current authorization evidence

### Verification commands

Authorization-slice verification completed on 2026-07-12 against commit `5e37048`
and the current working tree. This is not complete Stage 3 sign-off.

```bash
corepack pnpm lint
# PASS: 20/20 package tasks; 667 modules and 2,765 dependencies; no violations
corepack pnpm typecheck
# PASS: 30/30 Turbo tasks
corepack pnpm test
# PASS: 18/18 test files; 134/134 tests
corepack pnpm build
# PASS: 20-package scope; Next.js production build generated 42/42 pages
```

### Clean authorization database drill

- Disposable database: `iss_authz_task7_1783892977` (dropped after the drill).
- Ownership: created for the migration role; no credentials captured.
- Migration deploy: 11/11 migrations applied.
- Seed: completed twice before the test run.
- Role evidence: 6/6 expected roles; 6/6 at authorization version `1`.
- Focused test: `tests/integration/stage3-authorization.test.ts`, 12/12 passed.

### Authorization implementation evidence

- Database capability model and seed: `e07fcb6`, refined by `63f35ae`.
- Version-aware authorization and bounded cache failures: `63f35ae`, `2fae87e`.
- Resource/tenant isolation: `364aaf5`, `131df11`.
- Web route enforcement and denial semantics: `78df3ef`, `9df1277`, `9e54546`, `8790f34`.
- Generation/media worker reauthorization: `e9ae377`, `bf4e425`.
- Audited permission administration: `b148e7d`, `d00b8c9`.

### Open review gates

- Independent security review of capability semantics, route and worker call sites,
  cross-tenant behavior, identity provenance, cache staleness/versioning,
  transaction/audit behavior and tests is pending.
- Authentication lifecycle (B.3) and privacy/auditability (B.5) are not approved by
  this authorization evidence.
- Stage owner, independent reviewer and next-stage owner sign-off remain open.

## Historical Stage Gate (superseded)

- Stage owner sign-off: complete.
- Independent reviewer sign-off: complete, based on verified schema changes and authorization guards tests.
- Next-stage owner acceptance: complete; Stage 4 can proceed to build the Core Domain business logic using the secure tenancy models and authorization helpers.
