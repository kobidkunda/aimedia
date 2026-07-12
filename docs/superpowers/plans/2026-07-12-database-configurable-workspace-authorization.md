# Database-Configurable Workspace Authorization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace unsafe role ranking with PostgreSQL-backed named capabilities enforced consistently across workspace HTTP and worker boundaries.

**Architecture:** PostgreSQL stores role-to-capability assignments and membership status. `@iss/auth` exposes a fail-closed workspace authorizer with a versioned 30-second Redis cache, plus resource-scoped project, asset, and job guards. Routes and workers consume those guards; privileged permission changes update mappings and audit history atomically, then invalidate cache entries.

**Tech Stack:** Node.js 20.11+, TypeScript, Prisma/PostgreSQL, Redis/ioredis, Next.js Route Handlers, BullMQ, Vitest, pnpm 9.15/Corepack.

## Global Constraints

- Execute inside `/home/biolastic/project` on branch `codex/execute-iss-plan`; preserve unrelated dirty work.
- PostgreSQL is authoritative. Redis stores only ephemeral authorization cache entries with a maximum TTL of 30 seconds.
- Unknown roles, unknown capabilities, missing/revoked memberships, malformed cache data, and PostgreSQL failures deny access.
- System administration is separate from workspace permissions and cannot be granted through a workspace role.
- HTTP and queue callers cannot select their actor identity or expand authority with request/job fields.
- Cross-workspace resources return a safe not-found result that does not disclose foreign-resource existence.
- Security mutations and audit records commit in one PostgreSQL transaction; cache invalidation occurs after commit.
- Use TDD, update documentation with behavior changes, and make one reviewable commit per task.

---

## File Structure

- `packages/auth/src/permissions.ts`: stable capability vocabulary, parsing, and public types.
- `packages/auth/src/authorization-cache.ts`: versioned Redis cache encoding, validation, TTL, and invalidation.
- `packages/auth/src/workspace-authorization.ts`: membership/permission resolution and fail-closed capability checks.
- `packages/auth/src/resource-authorization.ts`: project, asset, and job ownership/tenant resolution.
- `packages/auth/src/index.ts`: Better Auth configuration plus re-exports; remove rank-based authorization.
- `packages/db/prisma/schema.prisma` and a new migration: membership revocation and role authorization version.
- `packages/db/prisma/seed.ts`: complete six-role default capability reconciliation.
- `applications/web/src/app/api/**/route.ts`: authenticated, resource-scoped capability enforcement.
- `packages/queue/src/index.ts`: immutable actor/workspace/capability context in user-triggered jobs.
- `applications/worker-generation/src/index.ts` and `applications/worker-media/src/index.ts`: execution-time authorization recheck.
- `applications/web/src/app/api/admin/roles/[roleName]/permissions/route.ts`: audited global permission assignment management.
- `tests/unit/authorization.test.ts`: pure capability/cache/failure behavior.
- `tests/integration/stage3-authorization.test.ts`: database-backed matrix, mutation, tenancy, and revocation evidence.
- `tests/api/routes.test.ts`: route identity and capability boundary evidence.
- `tests/unit/worker-authorization.test.ts`: worker recheck/no-side-effect evidence.

---

### Task 1: Authorization Schema and Default Capability Data

**Files:**
- Modify: `packages/db/prisma/schema.prisma`
- Create: `packages/db/prisma/migrations/20260712223000_database_authorization/migration.sql`
- Modify: `packages/db/prisma/seed.ts`
- Modify: `tests/integration/stage3-schema.test.ts`
- Create: `tests/integration/stage3-authorization.test.ts`

**Interfaces:**
- Produces: `SecurityRole.authorizationVersion: number`, `SecurityRole.updatedAt: Date`, `WorkspaceMember.revokedAt: Date | null`.
- Produces: canonical permission names consumed by `WorkspaceCapability` in Task 2.

- [ ] **Step 1: Write failing schema and seed tests**

Add assertions to `tests/integration/stage3-authorization.test.ts` that seed twice, load all six roles with included permissions, and compare them to this exact matrix:

```ts
const expected = {
  owner: ['asset.delete', 'asset.read', 'asset.write', 'billing.manage', 'billing.read', 'member.invite', 'member.manage', 'member.read', 'project.delete', 'project.read', 'project.write', 'review.comment', 'workspace.manage', 'workspace.read'],
  admin: ['asset.delete', 'asset.read', 'asset.write', 'billing.read', 'member.invite', 'member.manage', 'member.read', 'project.delete', 'project.read', 'project.write', 'review.comment', 'workspace.manage', 'workspace.read'],
  editor: ['asset.read', 'asset.write', 'member.read', 'project.read', 'project.write', 'review.comment', 'workspace.read'],
  reviewer: ['asset.read', 'member.read', 'project.read', 'review.comment', 'workspace.read'],
  viewer: ['asset.read', 'member.read', 'project.read', 'workspace.read'],
  'billing-manager': ['billing.manage', 'billing.read', 'member.read', 'project.read', 'workspace.read'],
} as const;
```

Also assert `WorkspaceMember.revokedAt` exists in Prisma DMMF and that every role begins with `authorizationVersion === 1`.

- [ ] **Step 2: Run tests and verify the expected failure**

Run:

```bash
corepack pnpm vitest run tests/integration/stage3-authorization.test.ts
```

Expected: FAIL because the new fields and complete capability mappings do not exist.

- [ ] **Step 3: Add schema fields and forward migration**

Add the following fields and index to the named existing models without changing
their other fields or relations:

```prisma
model WorkspaceMember {
  revokedAt DateTime?

  @@index([workspaceId, userId, revokedAt])
}

model SecurityRole {
  authorizationVersion Int      @default(1)
  updatedAt            DateTime @updatedAt
}

model SecurityPermission {
  updatedAt DateTime @updatedAt
}
```

Create migration SQL that adds the columns with safe defaults, removes only the temporary timestamp defaults Prisma does not own, and creates `WorkspaceMember_workspaceId_userId_revokedAt_idx`. Do not drop existing role assignments.

- [ ] **Step 4: Reconcile the complete default matrix transactionally**

Export these constants from `packages/db/prisma/seed.ts`:

```ts
export const workspaceRolePermissions = {
  owner: ['workspace.read', 'workspace.manage', 'member.read', 'member.invite', 'member.manage', 'project.read', 'project.write', 'project.delete', 'asset.read', 'asset.write', 'asset.delete', 'review.comment', 'billing.read', 'billing.manage'],
  admin: ['workspace.read', 'workspace.manage', 'member.read', 'member.invite', 'member.manage', 'project.read', 'project.write', 'project.delete', 'asset.read', 'asset.write', 'asset.delete', 'review.comment', 'billing.read'],
  editor: ['workspace.read', 'member.read', 'project.read', 'project.write', 'asset.read', 'asset.write', 'review.comment'],
  reviewer: ['workspace.read', 'member.read', 'project.read', 'asset.read', 'review.comment'],
  viewer: ['workspace.read', 'member.read', 'project.read', 'asset.read'],
  'billing-manager': ['workspace.read', 'member.read', 'project.read', 'billing.read', 'billing.manage'],
} as const;
```

Keep the existing delete-and-recreate reconciliation inside one Prisma transaction. Preserve `authorizationVersion` during idempotent seed runs.

- [ ] **Step 5: Generate, migrate both databases, and rerun tests**

Run:

```bash
corepack pnpm exec prisma format --schema packages/db/prisma/schema.prisma
corepack pnpm db:generate
corepack pnpm db:migrate
DATABASE_URL="$(sed -n 's/^DATABASE_URL=//p' .env.test)" corepack pnpm exec prisma migrate deploy --schema packages/db/prisma/schema.prisma
corepack pnpm vitest run tests/integration/stage3-schema.test.ts tests/integration/stage3-authorization.test.ts
```

Expected: migrations apply and both test files PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/db/prisma/schema.prisma packages/db/prisma/migrations/20260712223000_database_authorization packages/db/prisma/seed.ts tests/integration/stage3-schema.test.ts tests/integration/stage3-authorization.test.ts
git commit -m "Add database-backed workspace capabilities"
```

---

### Task 2: Fail-Closed Permission Resolver and Versioned Cache

**Files:**
- Create: `packages/auth/src/permissions.ts`
- Create: `packages/auth/src/authorization-cache.ts`
- Create: `packages/auth/src/workspace-authorization.ts`
- Modify: `packages/auth/src/index.ts`
- Create: `tests/unit/authorization.test.ts`
- Modify: `tests/unit/auth.test.ts`

**Interfaces:**
- Produces: `WorkspaceCapability`, `WorkspaceAuthorizationError`, `WorkspaceAuthorizer`.
- Produces: `createWorkspaceAuthorizer(deps)`, `workspaceAuthorizer`, `requireWorkspaceCapability(userId, workspaceId, capability)`.
- Consumes: Task 1 schema fields and permission names.

- [ ] **Step 1: Write failing pure resolver and cache tests**

Cover allow, missing grant, missing membership, revoked membership, unknown database capability, corrupt cache, Redis read/write failure, cache version mismatch, and PostgreSQL failure. Use injected fakes and assert PostgreSQL is consulted on cache miss/Redis failure and that a store failure rejects with status 403 without returning cached data from a mismatched version.

```ts
expect(await authorizer.hasCapability('user-1', 'workspace-1', 'billing.manage')).toBe(true);
await expect(authorizer.requireCapability('user-1', 'workspace-1', 'asset.write'))
  .rejects.toMatchObject({ status: 403, code: 'WORKSPACE_PERMISSION_DENIED' });
```

- [ ] **Step 2: Run tests and verify failure**

```bash
corepack pnpm vitest run tests/unit/authorization.test.ts
```

Expected: FAIL because the modules do not exist.

- [ ] **Step 3: Define the public capability contract**

In `permissions.ts` define one stable tuple and derive its type:

```ts
export const workspaceCapabilities = [
  'workspace.read', 'workspace.manage', 'member.read', 'member.invite', 'member.manage',
  'project.read', 'project.write', 'project.delete', 'asset.read', 'asset.write',
  'asset.delete', 'review.comment', 'billing.read', 'billing.manage',
] as const;
export type WorkspaceCapability = (typeof workspaceCapabilities)[number];
export const workspaceCapabilitySet = new Set<string>(workspaceCapabilities);
```

- [ ] **Step 4: Implement a validating cache adapter**

Expose:

```ts
export interface AuthorizationCache {
  get(roleName: string, version: number): Promise<ReadonlySet<WorkspaceCapability> | null>;
  set(roleName: string, version: number, permissions: ReadonlySet<WorkspaceCapability>): Promise<void>;
  invalidate(roleName: string): Promise<void>;
}

export function createRedisAuthorizationCache(redis: Pick<Redis, 'get' | 'set' | 'del'>, ttlSeconds = 30): AuthorizationCache;
```

Use keys `iss:authz:v1:role:<roleName>:<authorizationVersion>`, JSON arrays, the capability set for validation, and `EX 30`. Any malformed/unknown value returns `null`; Redis exceptions are caught by the authorizer, sanitized, and treated as cache misses.

- [ ] **Step 5: Implement database-backed authorization**

Expose dependency-injected interfaces:

```ts
export interface MembershipGrant {
  roleName: string;
  authorizationVersion: number;
  revokedAt: Date | null;
}
export interface AuthorizationStore {
  findMembershipGrant(userId: string, workspaceId: string): Promise<MembershipGrant | null>;
  listRolePermissions(roleName: string): Promise<string[]>;
}
export interface WorkspaceAuthorizer {
  hasCapability(userId: string, workspaceId: string, capability: WorkspaceCapability): Promise<boolean>;
  requireCapability(userId: string, workspaceId: string, capability: WorkspaceCapability): Promise<MembershipGrant>;
}
```

The Prisma store must resolve the member and matching `SecurityRole` by canonical mapped role name, reject revoked records, validate every permission name, and never use rank comparisons. Export a default authorizer wired to Prisma and Redis, plus the convenience function `requireWorkspaceCapability`.

- [ ] **Step 6: Remove rank authorization and export the deep interface**

Delete `hasWorkspaceRole` and role-threshold behavior from `packages/auth/src/index.ts`. Re-export the new contracts and retain temporary compatibility only by changing `requireWorkspaceMember` to accept a `WorkspaceCapability`, never a role name.

- [ ] **Step 7: Run unit and package gates**

```bash
corepack pnpm vitest run tests/unit/authorization.test.ts tests/unit/auth.test.ts
corepack pnpm --filter @iss/auth lint
corepack pnpm --filter @iss/auth typecheck
corepack pnpm --filter @iss/auth build
```

Expected: all commands PASS and no assertion says a viewer satisfies billing-manager.

- [ ] **Step 8: Commit**

```bash
git add packages/auth/src packages/auth/package.json tests/unit/authorization.test.ts tests/unit/auth.test.ts pnpm-lock.yaml
git commit -m "Replace workspace role ranks with capabilities"
```

---

### Task 3: Resource-Scoped Project, Asset, and Job Guards

**Files:**
- Create: `packages/auth/src/resource-authorization.ts`
- Modify: `packages/auth/src/index.ts`
- Modify: `tests/integration/stage3-authorization.test.ts`

**Interfaces:**
- Consumes: `WorkspaceAuthorizer.requireCapability` from Task 2.
- Produces: `authorizeProject`, `authorizeAsset`, `authorizeJob` with safe not-found behavior.

- [ ] **Step 1: Write cross-tenant resource tests**

Create two users, two workspaces, projects/assets/jobs in each, and assert:

```ts
await expect(authorizeProject(userA.id, projectB.id, 'project.read'))
  .rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
await expect(authorizeAsset(userA.id, assetB.id, 'asset.write'))
  .rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
await expect(authorizeJob(userA.id, jobB.id, 'project.write'))
  .rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
```

Also prove personal projects allow only `ownerId` and workspace projects use capability assignments.

- [ ] **Step 2: Run the focused test and verify failure**

```bash
corepack pnpm vitest run tests/integration/stage3-authorization.test.ts
```

Expected: FAIL because resource guards are absent.

- [ ] **Step 3: Implement scoped guards**

Expose:

```ts
export async function authorizeProject(userId: string, projectId: string, capability: Extract<WorkspaceCapability, `project.${string}`>): Promise<Project>;
export async function authorizeAsset(userId: string, assetId: string, capability: Extract<WorkspaceCapability, `asset.${string}`>): Promise<Asset & { project: Project }>;
export async function authorizeJob(userId: string, jobId: string, capability: 'project.read' | 'project.write'): Promise<Job & { project: Project }>;
```

Fetch each resource with its authoritative project/workspace relation. Personal resources require `ownerId === userId`. Workspace resources call the Task 2 authorizer. Convert missing, foreign, and permission-denied results to the same `RESOURCE_NOT_FOUND` error at external resource boundaries.

- [ ] **Step 4: Run focused tests and auth package gates**

```bash
corepack pnpm vitest run tests/integration/stage3-authorization.test.ts
corepack pnpm --filter @iss/auth typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/auth/src/resource-authorization.ts packages/auth/src/index.ts tests/integration/stage3-authorization.test.ts
git commit -m "Add tenant-scoped resource authorization"
```

---

### Task 4: Enforce Capabilities Across HTTP Boundaries

**Files:**
- Modify: `applications/web/src/app/api/projects/route.ts`
- Modify: `applications/web/src/app/api/assets/route.ts`
- Modify: `applications/web/src/app/api/jobs/route.ts`
- Modify: `applications/web/src/app/api/billing/credits/route.ts`
- Modify: `applications/web/src/app/api/billing/invoices/route.ts`
- Modify: `applications/web/src/app/api/billing/payments/route.ts`
- Modify: `applications/web/src/lib/api-auth.ts`
- Modify: `tests/api/routes.test.ts`

**Interfaces:**
- Consumes: Task 2 workspace capability guard and Task 3 resource guards.
- Produces: route behavior where authenticated identity is the only actor authority.

- [ ] **Step 1: Expand failing route tests**

Use the explicit `installApiAuthTestResolver` seam and mocked auth guards. For each route, cover unauthenticated, allowed, denied, and cross-workspace cases. At minimum assert:

```ts
expect(await GET(unauthenticatedRequest)).toMatchObject({ status: 401 });
expect(await POST(crossTenantRequest)).toMatchObject({ status: 404 });
expect(authorizeProjectMock).toHaveBeenCalledWith('session-user', 'project-1', 'project.write');
expect(prismaMock.project.create).toHaveBeenCalledWith({
  data: expect.objectContaining({ ownerId: 'session-user' }),
});
```

Add explicit billing-manager allow tests and viewer/editor billing-deny tests. Ensure no Prisma mutation, queue enqueue, payment call, or audit write occurs after denial.

- [ ] **Step 2: Run route tests and verify failure**

```bash
corepack pnpm vitest run tests/api/routes.test.ts
```

Expected: FAIL on missing capability calls and unsafe owner-only query behavior.

- [ ] **Step 3: Replace owner-only checks with scoped authorization**

Apply this mapping:

```ts
const routeCapabilities = {
  projectsGet: 'project.read',
  projectsPost: 'project.write',
  assetsGet: 'asset.read',
  assetsPost: 'asset.write',
  jobsGet: 'project.read',
  jobsPost: 'project.write',
  creditsGet: 'billing.read',
  invoicesGet: 'billing.read',
  invoicesPost: 'billing.manage',
  paymentsPost: 'billing.manage',
} as const;
```

List routes must derive accessible workspace IDs from active memberships with the required capability; detail/mutation routes must use Task 3 guards. Remove `userId` and `actorId` as authorization inputs. Keep them only as rejected compatibility fields when they mismatch the session.

- [ ] **Step 4: Add safe error mapping**

Map authentication to 401, capability denial to 403 only when no foreign resource identifier is involved, scoped resource denial to 404, validation to 400/422, and unexpected failures to a sanitized 500. Do not log raw request bodies, headers, tokens, provider credentials, or Prisma error objects.

- [ ] **Step 5: Run focused tests and web gates**

```bash
corepack pnpm vitest run tests/api/routes.test.ts tests/unit/web-routes.test.ts
corepack pnpm --filter @iss/web lint
corepack pnpm --filter @iss/web typecheck
corepack pnpm --filter @iss/web build
```

Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add applications/web/src/app/api applications/web/src/lib/api-auth.ts tests/api/routes.test.ts
git commit -m "Enforce workspace capabilities in web APIs"
```

---

### Task 5: Carry and Recheck Authorization in Queued Work

**Files:**
- Modify: `packages/queue/src/index.ts`
- Modify: `applications/web/src/app/api/jobs/route.ts`
- Modify: `applications/worker-generation/src/index.ts`
- Modify: `applications/worker-media/src/index.ts`
- Create: `tests/unit/worker-authorization.test.ts`
- Modify: `tests/api/routes.test.ts`

**Interfaces:**
- Produces: `UserAuthorizationContext` and updated generation/media job payloads.
- Consumes: `authorizeJob` from Task 3.

- [ ] **Step 1: Write failing contract and worker tests**

Define expected payload evidence:

```ts
expect(enqueue).toHaveBeenCalledWith('generation', 'generate', {
  jobId: 'job-1',
  authorization: {
    actorId: 'session-user',
    workspaceId: 'workspace-1',
    capability: 'project.write',
  },
});
```

Mock `authorizeJob` to deny at worker execution and assert provider generation, media processing, credit reservation/capture, output writes, and `RUNNING` transitions are not called. Add an allow case and a revocation-between-submit-and-execute case.

- [ ] **Step 2: Run tests and verify failure**

```bash
corepack pnpm vitest run tests/unit/worker-authorization.test.ts tests/api/routes.test.ts
```

Expected: FAIL because queue payloads lack authorization context and workers do not recheck.

- [ ] **Step 3: Add immutable queue authorization context**

In `@iss/queue` define:

```ts
export type UserAuthorizationContext = Readonly<{
  actorId: string;
  workspaceId: string | null;
  capability: 'project.write';
}>;
export type GenerationJobData = Readonly<{ jobId: string; authorization: UserAuthorizationContext; idempotencyKey?: string }>;
export type MediaJobData = Readonly<{ jobId: string; authorization: UserAuthorizationContext; idempotencyKey?: string }>;
```

The route constructs this only after Task 3 authorization. The job's authoritative project relation must match the context workspace before enqueue.

- [ ] **Step 4: Recheck before side effects in both workers**

At the start of each processor, after loading but before setting `RUNNING`, reserving credits, calling providers, or processing media:

```ts
const authorized = await authorizeJob(job.data.authorization.actorId, job.data.jobId, 'project.write');
if ((authorized.project.workspaceId ?? null) !== job.data.authorization.workspaceId) {
  throw new WorkspaceAuthorizationError('WORKSPACE_CONTEXT_MISMATCH', 403);
}
```

Record a sanitized `authorization.denied` queue event and mark the job failed without external side effects. Never trust `actorId` as proof; it is an input to the authoritative recheck.

- [ ] **Step 5: Run worker, queue, route, and boundary gates**

```bash
corepack pnpm vitest run tests/unit/worker-authorization.test.ts tests/api/routes.test.ts
corepack pnpm --filter @iss/queue typecheck
corepack pnpm --filter @iss/worker-generation typecheck
corepack pnpm --filter @iss/worker-media typecheck
corepack pnpm boundaries
```

Expected: PASS with no application-to-application imports.

- [ ] **Step 6: Commit**

```bash
git add packages/queue/src/index.ts applications/web/src/app/api/jobs/route.ts applications/worker-generation/src/index.ts applications/worker-media/src/index.ts tests/unit/worker-authorization.test.ts tests/api/routes.test.ts
git commit -m "Recheck authorization in user job workers"
```

---

### Task 6: Audited Permission Administration and Cache Invalidation

**Files:**
- Create: `packages/auth/src/permission-administration.ts`
- Modify: `packages/auth/src/index.ts`
- Create: `applications/web/src/app/api/admin/roles/[roleName]/permissions/route.ts`
- Modify: `tests/integration/stage3-authorization.test.ts`
- Modify: `tests/api/routes.test.ts`
- Create: `docs/operations/workspace-authorization.md`

**Interfaces:**
- Produces: `replaceRolePermissions(actorId, roleName, permissions)`.
- Consumes: Task 2 capability vocabulary/cache and existing system-admin authentication.

- [ ] **Step 1: Write failing mutation, rollback, and route tests**

Test valid replacement, unknown role, unknown capability, audit metadata, version increment, immediate new authorization result, audit insertion failure rollback, Redis invalidation failure, unauthenticated 401, non-admin 403, and workspace owner 403. Assert the mutation result shape:

```ts
expect(result).toEqual({
  roleName: 'viewer',
  authorizationVersion: 2,
  permissions: ['asset.read', 'project.read', 'workspace.read'],
});
```

- [ ] **Step 2: Run focused tests and verify failure**

```bash
corepack pnpm vitest run tests/integration/stage3-authorization.test.ts tests/api/routes.test.ts
```

Expected: FAIL because the service and route are absent.

- [ ] **Step 3: Implement transactional permission replacement**

Expose:

```ts
export async function replaceRolePermissions(input: {
  actorId: string;
  roleName: string;
  permissions: WorkspaceCapability[];
}): Promise<{ roleName: string; authorizationVersion: number; permissions: WorkspaceCapability[] }>;
```

Inside one Prisma transaction: lock/load the role, validate all permission rows, capture previous grants, replace mappings, increment `authorizationVersion`, and insert `security.role-permissions.replace` audit metadata containing previous/new sorted capability arrays. After commit, invalidate the role cache. If invalidation fails, emit a sanitized alert and return success because the new version makes old-version keys unreachable.

- [ ] **Step 4: Add the system-admin-only route**

`PUT /api/admin/roles/:roleName/permissions` accepts only `{ permissions: string[] }`, derives `actorId` from `resolveAdminUser`, validates with the capability tuple, calls the service, and returns the result. It never accepts workspace roles as system-admin authority.

- [ ] **Step 5: Write the operations runbook**

Document the default matrix, permission-change command/API, audit action, cache key/version/TTL, invalidation behavior, rollback procedure, Redis/PostgreSQL failure behavior, alerts, and an emergency revocation verification query. Do not claim unimplemented UI behavior.

- [ ] **Step 6: Run focused tests and package gates**

```bash
corepack pnpm vitest run tests/integration/stage3-authorization.test.ts tests/api/routes.test.ts
corepack pnpm --filter @iss/auth typecheck
corepack pnpm --filter @iss/web typecheck
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add packages/auth/src applications/web/src/app/api/admin/roles tests/integration/stage3-authorization.test.ts tests/api/routes.test.ts docs/operations/workspace-authorization.md
git commit -m "Add audited workspace permission administration"
```

---

### Task 7: Authorization Gate Verification and Evidence

**Files:**
- Modify: `docs/operations/stage-3-requirement-test-matrix.md`
- Modify: `docs/operations/stage-3-review.md`
- Modify only after evidence: `docs/plan/plan_execution/stage-03/todos3.md`

**Interfaces:**
- Consumes: all Tasks 1–6.
- Produces: reviewable Stage 3 authorization evidence; does not close authentication/privacy gates.

- [ ] **Step 1: Run the clean authorization database drill**

Create a disposable PostgreSQL database owned by the migration role, deploy all migrations, seed twice, run `stage3-authorization.test.ts` against it, verify the six role mappings and authorization versions, then drop it. Capture only database name, migration count, role count, and pass/fail; never credentials.

- [ ] **Step 2: Run complete repository gates**

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

Expected: every command exits 0. Record exact test-file/test counts.

- [ ] **Step 3: Request independent security review**

The reviewer must inspect capability semantics, all route/worker call sites, cross-tenant behavior, identity provenance, cache staleness/versioning, transaction/audit behavior, and tests. Resolve every Critical/High finding and repeat the relevant gates until approved.

- [ ] **Step 4: Update evidence conservatively**

Map each authorization requirement to exact tests/files/commits. Check only B.4, authorization entries in C/D, and reviewer/gate items actually proven by the final evidence. Leave B.3 authentication and B.5 privacy unchecked.

- [ ] **Step 5: Commit evidence**

```bash
git add docs/operations/stage-3-requirement-test-matrix.md docs/operations/stage-3-review.md docs/plan/plan_execution/stage-03/todos3.md
git commit -m "Record verified stage 3 authorization evidence"
```
