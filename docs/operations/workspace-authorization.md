# Workspace authorization operations

PostgreSQL is authoritative for workspace role permissions. Redis is an optional, short-lived authorization cache; it must never be used as permanent permission state.

## Default matrix

The seeded matrix is:

| Role | Capabilities |
| --- | --- |
| `owner` | `workspace.read`, `workspace.manage`, `member.read`, `member.invite`, `member.manage`, `project.read`, `project.write`, `project.delete`, `asset.read`, `asset.write`, `asset.delete`, `review.comment`, `billing.read`, `billing.manage` |
| `admin` | `workspace.read`, `workspace.manage`, `member.read`, `member.invite`, `member.manage`, `project.read`, `project.write`, `project.delete`, `asset.read`, `asset.write`, `asset.delete`, `review.comment`, `billing.read` |
| `editor` | `workspace.read`, `member.read`, `project.read`, `project.write`, `asset.read`, `asset.write`, `review.comment` |
| `reviewer` | `workspace.read`, `member.read`, `project.read`, `asset.read`, `review.comment` |
| `viewer` | `workspace.read`, `member.read`, `project.read`, `asset.read` |
| `billing-manager` | `workspace.read`, `member.read`, `project.read`, `billing.read`, `billing.manage` |

To restore all six roles to this matrix in an environment configured with the application secrets, run:

```bash
corepack pnpm db:seed
```

The seed replaces every mapping for each default role with the matrix above. It does not reset `authorizationVersion`; restoration through the administration API is preferred when an incremented version and audit event are required. After a seed restoration, increment affected role versions through the administration API before relying on authorization caches.

Check the complete stored matrix with:

```sql
SELECT r.name, r."authorizationVersion", array_agg(p.name ORDER BY p.name) AS permissions
FROM "SecurityRole" r
LEFT JOIN "RolePermission" rp ON rp."roleId" = r.id
LEFT JOIN "SecurityPermission" p ON p.id = rp."permissionId"
WHERE r.name IN ('owner', 'admin', 'editor', 'reviewer', 'viewer', 'billing-manager')
GROUP BY r.name, r."authorizationVersion"
ORDER BY r.name;
```

## Replace permissions

A system administrator may send:

```http
PUT /api/admin/roles/viewer/permissions
Content-Type: application/json

{"permissions":["asset.read","project.read","workspace.read"]}
```

The endpoint accepts only the `permissions` property and only capabilities in the application capability tuple. Workspace ownership or a workspace `owner` role does not grant access to this endpoint.

The database transaction locks the role, validates permission rows, replaces mappings, increments `SecurityRole.authorizationVersion`, and writes audit action `security.role-permissions.replace`. Audit metadata contains sorted `previousPermissions` and `newPermissions` arrays. Any PostgreSQL or audit-write failure rolls back the entire replacement.

## Cache and failure behavior

Role grants use keys shaped `iss:authz:v1:role:<role-name>:<authorization-version>` with a maximum TTL of 30 seconds. A successful database commit changes the version before invalidation is attempted, so old keys are unreachable even when Redis is unavailable. Post-commit invalidation deletes indexed versions best-effort. Failure emits the sanitized alert `authorization_cache_invalidation_failed` with role name and committed authorization version; the API still reports success.

Authorization reads fail closed when PostgreSQL is unavailable. Redis read/write failures fall back to PostgreSQL. A permission replacement fails without partial changes when PostgreSQL is unavailable.

## Rollback and emergency revocation

To roll back, obtain the prior sorted capability array from the audit event and submit it through the same PUT endpoint. This creates a new version and a new audit event; do not manually decrement the version.

For emergency revocation, submit the reduced capability list, verify a successful response, then verify PostgreSQL directly:

```sql
SELECT r.name, r."authorizationVersion", array_agg(p.name ORDER BY p.name) AS permissions
FROM "SecurityRole" r
LEFT JOIN "RolePermission" rp ON rp."roleId" = r.id
LEFT JOIN "SecurityPermission" p ON p.id = rp."permissionId"
WHERE r.name = 'viewer'
GROUP BY r.name, r."authorizationVersion";
```

Confirm the version increased and the revoked capability is absent. Also confirm a `security.role-permissions.replace` audit row exists for that role. Redis recovery is not required for correctness; stale versioned entries expire within 30 seconds.
