-- Restores the mapping immediately preceding 2026-07-12's expanded six-role
-- capability matrix. This does not restore rank-based authorization.
-- Run with psql -v actor_id='<current ADMIN user id>' -f <this-file>.
BEGIN;

CREATE TEMP TABLE rollback_role_permissions(role_name TEXT, permission_name TEXT) ON COMMIT DROP;
INSERT INTO rollback_role_permissions VALUES
 ('owner','workspace.manage'),('owner','project.write'),('owner','asset.write'),('owner','billing.manage'),
 ('admin','workspace.manage'),('admin','project.write'),('admin','asset.write'),
 ('editor','project.write'),('editor','asset.write'),
 ('reviewer','project.read'),('reviewer','asset.read'),('reviewer','review.comment'),
 ('viewer','project.read'),('viewer','asset.read'),
 ('billing-manager','project.read'),('billing-manager','billing.manage');

DELETE FROM "RolePermission" rp USING "SecurityRole" r
WHERE rp."roleId" = r.id AND r.name IN ('owner','admin','editor','reviewer','viewer','billing-manager');

INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT r.id, p.id FROM rollback_role_permissions m
JOIN "SecurityRole" r ON r.name = m.role_name
JOIN "SecurityPermission" p ON p.name = m.permission_name
ON CONFLICT DO NOTHING;

UPDATE "SecurityRole" SET "authorizationVersion" = "authorizationVersion" + 1
WHERE name IN ('owner','admin','editor','reviewer','viewer','billing-manager');

INSERT INTO "AuditLog" (id, "actorId", action, "entityType", "entityId", metadata, "createdAt")
SELECT gen_random_uuid()::text, :'actor_id', 'security.role-mappings.rollback', 'SecurityRole', r.id,
 jsonb_build_object('rollbackArtifact','20260712_restore_prior_workspace_role_mappings','authorizationVersion',r."authorizationVersion"), now()
FROM "SecurityRole" r WHERE r.name IN ('owner','admin','editor','reviewer','viewer','billing-manager');

COMMIT;
