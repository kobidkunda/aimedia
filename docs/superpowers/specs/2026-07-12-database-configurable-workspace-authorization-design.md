# Database-Configurable Workspace Authorization Design

## Scope

Replace the current total-order workspace-role check with database-backed,
resource/action permissions. This design covers the six required workspace
roles, reusable guards for HTTP and worker flows, tenant isolation, cache
behavior, auditing, and verification. System administration remains a separate
system-role boundary and cannot be granted through a workspace role.

## Source of truth

PostgreSQL is authoritative:

- `WorkspaceMember.roleName` identifies one of the six workspace roles.
- `SecurityRole.name` is the canonical role name.
- `SecurityPermission.name` is a stable capability key.
- `RolePermission` is the many-to-many assignment.

Seed reconciliation establishes safe defaults but does not hard-code runtime
authorization. Role and permission records are managed transactionally by a
privileged service, and every mutation emits an audit event. Unknown roles,
unknown permissions, missing memberships, disabled memberships, database
errors, and malformed context deny access.

## Capability vocabulary and defaults

The initial capability vocabulary is:

- `workspace.read`, `workspace.manage`
- `member.read`, `member.invite`, `member.manage`
- `project.read`, `project.write`, `project.delete`
- `asset.read`, `asset.write`, `asset.delete`
- `review.comment`
- `billing.read`, `billing.manage`

Default grants are:

| Role | Capabilities |
| --- | --- |
| owner | Every workspace capability |
| admin | Workspace read/manage, member read/invite/manage, project and asset read/write/delete, review comments, billing read |
| editor | Workspace read, member read, project and asset read/write, review comments |
| reviewer | Workspace read, member read, project and asset read, review comments |
| viewer | Workspace, member, project, and asset read only |
| billing-manager | Workspace read, member read, project read, billing read/manage |

`billing-manager` is deliberately orthogonal to content mutation. A viewer
never inherits billing access, and a billing manager never inherits asset or
project mutation. Runtime code checks named capabilities, never role rank.

## Authorization interface

The authentication package exposes a deep interface around these operations:

- resolve a user's membership in a workspace;
- resolve the membership role's current permission set;
- require one named permission;
- require all or any of a small explicit permission set;
- resolve a project, asset, or job and derive its workspace before checking;
- construct a signed authorization context for queued work.

HTTP handlers pass the authenticated user ID and resource ID. They never accept
an actor ID or workspace identity as authority. Scoped repository queries bind
the resource lookup and tenant boundary. A missing resource returns the same
safe not-found result whether it belongs to another tenant or does not exist,
preventing ID enumeration.

Workers receive immutable actor, workspace, resource, and requested-capability
fields in the job contract. Submission checks permission before enqueueing.
Workers re-resolve the authoritative resource/workspace relationship and
permission before irreversible or externally visible operations. A permission
revocation therefore prevents queued work that has not crossed that boundary.

## Cache and invalidation

Redis stores only an ephemeral role-to-permission cache with a maximum
30-second TTL. PostgreSQL remains authoritative. Cache misses and Redis outages
fall back to PostgreSQL; PostgreSQL failure denies access. Successful role or
permission mutations delete the affected cache key after their database
transaction commits. The short TTL bounds stale access if an administrator
changes assignments outside the supported service.

Cache entries contain only role names, capability names, and a schema version;
they contain no personal data or permanent authorization state. Invalid or
unknown cache payloads are discarded and reloaded from PostgreSQL.

## Administration and audit behavior

Only authenticated system administrators may change the permission vocabulary
or role assignments. Workspace owners may manage memberships within the
capabilities granted to `owner`, but cannot edit the global role definitions.

Role-assignment, membership-role, invitation-role, and permission-definition
changes are transactional with their corresponding audit event. Audit metadata
records the actor, workspace, affected role/member, previous grants, and new
grants without secrets or unnecessary personal data. Audit-write failure rolls
back the security mutation.

## Failure handling

- No membership, unknown role, missing permission, or cross-workspace resource:
  deny without revealing foreign-resource existence.
- Redis unavailable or corrupt: record a sanitized operational event and query
  PostgreSQL.
- PostgreSQL unavailable during membership or cache-miss resolution: deny. A
  previously validated cache hit remains usable only inside its 30-second TTL.
- Cache invalidation failure after commit: record an alert; the 30-second TTL
  bounds exposure. High-risk permission removals also write a revocation epoch
  checked by guards before using a cached grant.
- Job authorization mismatch: fail the job without provider calls, credit
  capture, or permanent output and emit an audited failure event.

## Verification

Automated evidence must include:

1. A six-role-by-capability matrix proving every allow and deny decision.
2. Database mutation tests proving permission changes affect runtime decisions.
3. Cross-workspace read and mutation tests for projects, assets, jobs, billing,
   membership, and administrative operations.
4. Unknown-role, unknown-permission, missing-membership, Redis-failure,
   PostgreSQL-failure, corrupt-cache, and invalidation tests.
5. Route tests proving caller-supplied user, actor, workspace, and resource IDs
   cannot expand authority.
6. Worker tests proving submission checks, execution-time rechecks, revocation,
   and no side effects on authorization failure.
7. Transaction tests proving security mutations cannot succeed without their
   immutable audit event.
8. Lint, typecheck, unit, integration, database, security, and build gates plus
   an independent authorization/security review.

## Migration and rollback

The existing role/permission tables are retained and expanded without dropping
data. Seed reconciliation adds the complete capability vocabulary and replaces
the six default mappings transactionally. Runtime deployment occurs only after
the data migration is present. Rollback restores the prior application version
and prior default mappings from a versioned migration; it never converts the
model back to unsafe rank inheritance. Cache keys are versioned so rollback
cannot interpret entries written by an incompatible authorization schema.
