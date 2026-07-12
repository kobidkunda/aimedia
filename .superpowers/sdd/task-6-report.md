# Task 6 report

## Status

Complete. Audited role permission replacement, authorization-version increment, post-commit cache invalidation, the system-admin-only PUT route, failure handling, tests, and the operations runbook are implemented.

## RED

Command:

`corepack pnpm vitest run tests/integration/stage3-authorization.test.ts tests/api/routes.test.ts`

Result: exit 1. Five expected failures: three route imports failed because the route was absent, and two integration tests failed with `replaceRolePermissions is not a function`. The other 46 tests passed.

## GREEN

Initial command after implementation:

`corepack pnpm vitest run tests/integration/stage3-authorization.test.ts tests/api/routes.test.ts`

Result: exit 0; 51 tests passed.

After adding explicit rollback/invalidation failure coverage, a repeated run initially found persisted integration fixture state (`viewer.authorizationVersion` was 2 rather than 1). The fixture was made deterministic by restoring the seeded mappings/version before and after the suite.

Final exact gate command:

`corepack pnpm vitest run tests/integration/stage3-authorization.test.ts tests/api/routes.test.ts && corepack pnpm --filter @iss/auth typecheck && corepack pnpm --filter @iss/web typecheck`

Result: exit 0; 53 tests passed, `@iss/auth` typecheck passed, and `@iss/web` typecheck passed.

Review follow-up clean-checkout reproduction used a detached worktree at `43ae305`, applied only the manifest/runbook changes, installed with `corepack pnpm install --frozen-lockfile`, generated Prisma Client, and deleted `packages/auth/dist`. In that state, the exact prescribed sequence passed without an auth prebuild:

`corepack pnpm --filter @iss/auth typecheck`

`corepack pnpm --filter @iss/web typecheck`

Both exited 0. In the shared working tree, `corepack pnpm --filter @iss/auth build` and `corepack pnpm --filter @iss/web build` both exited 0; the web production build compiled and generated all 42 static pages. The first offline frozen install attempt failed because an AWS SDK tarball was absent from the local pnpm store; the online frozen install completed without lockfile changes. A direct `corepack pnpm db:generate` attempt was blocked by the clean worktree's expected missing `.env.application.local`, so the environment-independent equivalent `corepack pnpm exec prisma generate --schema packages/db/prisma/schema.prisma` was used.

Self-review: `git diff --check` passed for all Task 6 paths. The transaction locks the role, validates authoritative permission rows, replaces mappings, increments the version, and inserts the audit event atomically. Cache invalidation occurs only after commit; failure is sanitized and does not undo success. The route derives the actor from `resolveAdminUser`; workspace roles are never consulted for system authority.

## Files

- `packages/auth/src/permission-administration.ts`
- `packages/auth/src/index.ts`
- `applications/web/src/app/api/admin/roles/[roleName]/permissions/route.ts`
- `tests/integration/stage3-authorization.test.ts`
- `tests/api/routes.test.ts`
- `docs/operations/workspace-authorization.md`
- `.superpowers/sdd/task-6-report.md`

## Commit

Implementation and report: `b148e7d` (`Add audited workspace permission administration`). The report hash annotation is recorded in the follow-up report-only commit.

## Concerns

- The Vitest run prints the repository's existing Vite CJS deprecation warning; it does not affect the passing result.
- Clean typechecking no longer requires ignored auth declarations. A nested package `exports` condition gives TypeScript `src/index.ts` while runtime imports retain `dist/index.js`; both auth and web production builds pass.
