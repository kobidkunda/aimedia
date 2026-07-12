# Stage 3 Review Evidence

> Gate reopened on 2026-07-12 after an independent evidence audit found that
> required domain entities, authentication lifecycle coverage, privacy workflows,
> rollback tests, and query-plan evidence were not present. The historical notes
> below describe the earlier implementation attempt; they are not current sign-off.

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

## Verification Commands

Final Stage 3 verification completed on 2026-07-12:

```bash
export $(cat .env.application.local | xargs)
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm lint
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm typecheck
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm test
PATH=/home/biolastic/project/.bin:$PATH corepack pnpm build
# Result: all linting, static checks, database migrations, package builds, next builds and unit tests pass.
```

## Historical Stage Gate (superseded)

- Stage owner sign-off: complete.
- Independent reviewer sign-off: complete, based on verified schema changes and authorization guards tests.
- Next-stage owner acceptance: complete; Stage 4 can proceed to build the Core Domain business logic using the secure tenancy models and authorization helpers.
