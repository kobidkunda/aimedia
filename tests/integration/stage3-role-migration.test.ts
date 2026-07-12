import { randomBytes, randomUUID } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

import { PrismaClient } from '@prisma/client';
import { describe, expect, it } from 'vitest';

const migrationsRoot = resolve('packages/db/prisma/migrations');
const firstFour = [
  '20260712104100_init',
  '20260712122557_add_better_auth_models',
  '20260712123009_add_workspace_models',
  '20260712180000_stage4_domain_expansion',
];
const roleMigration = '20260712210000_stage3_domain_completion';
const supportedRoles = ['owner', 'admin', 'editor', 'reviewer', 'viewer', 'billing-manager'];

function loadEnvFile(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of readFileSync(resolve('.env'), 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator > 0) result[trimmed.slice(0, separator)] = trimmed.slice(separator + 1);
  }
  return result;
}

const localEnv = loadEnvFile();
const postgresUser = localEnv.POSTGRES_USER;
const migrationUser = localEnv.POSTGRES_MIGRATION_USER;
const migrationPassword = localEnv.POSTGRES_MIGRATION_PASSWORD;
const postgresPort = localEnv.POSTGRES_PORT ?? '5432';
const container = localEnv.POSTGRES_CONTAINER_NAME ?? 'iss-postgres';

function psql(sql: string): void {
  execFileSync('docker', ['exec', container, 'psql', '-v', 'ON_ERROR_STOP=1', '-U', postgresUser, '-d', 'postgres', '-c', sql], {
    stdio: 'pipe',
  });
}

function databaseUrl(database: string): string {
  return `postgresql://${encodeURIComponent(migrationUser)}:${encodeURIComponent(migrationPassword)}@127.0.0.1:${postgresPort}/${database}?schema=public`;
}

function createMigrationFixture(): { database: string; directory: string; schema: string; url: string } {
  const token = randomBytes(6).toString('hex');
  const database = `iss_role_migration_${token}`;
  const directory = mkdtempSync(join(tmpdir(), 'iss-role-migration-'));
  const schema = join(directory, 'schema.prisma');
  const fixtureMigrations = join(directory, 'migrations');
  mkdirSync(fixtureMigrations);
  cpSync(resolve('packages/db/prisma/schema.prisma'), schema);
  cpSync(resolve('packages/db/prisma/migrations/migration_lock.toml'), join(fixtureMigrations, 'migration_lock.toml'));
  for (const migration of firstFour) cpSync(join(migrationsRoot, migration), join(fixtureMigrations, migration), { recursive: true });
  psql(`CREATE DATABASE "${database}" OWNER "${migrationUser}"`);
  return { database, directory, schema, url: databaseUrl(database) };
}

function deploy(schema: string, url: string): void {
  execFileSync('corepack', ['pnpm', 'exec', 'prisma', 'migrate', 'deploy', '--schema', schema], {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'pipe',
  });
}

async function insertLegacyRoles(client: PrismaClient, roles: string[]): Promise<void> {
  for (const role of roles) {
    await insertLegacyRolePair(client, role, role);
  }
}

async function insertLegacyRolePair(client: PrismaClient, memberRole: string, invitationRole: string): Promise<void> {
  const userId = randomUUID();
  const workspaceId = randomUUID();
  await client.$executeRawUnsafe(
      'INSERT INTO "User" ("id", "email", "updatedAt") VALUES ($1, $2, NOW())',
      userId,
      `${memberRole}-${userId}@example.test`,
    );
    await client.$executeRawUnsafe(
      'INSERT INTO "Workspace" ("id", "name", "updatedAt") VALUES ($1, $2, NOW())',
      workspaceId,
      memberRole,
    );
    await client.$executeRawUnsafe(
      'INSERT INTO "WorkspaceMember" ("id", "workspaceId", "userId", "roleName", "updatedAt") VALUES ($1, $2, $3, $4, NOW())',
      randomUUID(),
      workspaceId,
      userId,
      memberRole,
    );
    await client.$executeRawUnsafe(
      'INSERT INTO "WorkspaceInvitation" ("id", "workspaceId", "email", "role", "token", "expiresAt") VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL \'1 day\')',
      randomUUID(),
      workspaceId,
      `invite-${invitationRole}-${userId}@example.test`,
      invitationRole,
      randomUUID(),
    );
}

async function destroyFixture(fixture: ReturnType<typeof createMigrationFixture>, client?: PrismaClient): Promise<void> {
  await client?.$disconnect().catch(() => undefined);
  psql(`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${fixture.database}' AND pid <> pg_backend_pid()`);
  psql(`DROP DATABASE IF EXISTS "${fixture.database}"`);
  rmSync(fixture.directory, { recursive: true, force: true });
}

describe('Stage 3 workspace-role migration', () => {
  it('preserves every supported legacy role in both real tables', async () => {
    const fixture = createMigrationFixture();
    let client: PrismaClient | undefined;
    try {
      deploy(fixture.schema, fixture.url);
      client = new PrismaClient({ datasourceUrl: fixture.url });
      await insertLegacyRoles(client, supportedRoles);
      await client.$disconnect();
      client = undefined;

      cpSync(join(migrationsRoot, roleMigration), join(fixture.directory, 'migrations', roleMigration), { recursive: true });
      deploy(fixture.schema, fixture.url);
      client = new PrismaClient({ datasourceUrl: fixture.url });
      const members = await client.$queryRawUnsafe<Array<{ role: string }>>(
        'SELECT "roleName"::text AS role FROM "WorkspaceMember" ORDER BY role',
      );
      const invitations = await client.$queryRawUnsafe<Array<{ role: string }>>(
        'SELECT "role"::text AS role FROM "WorkspaceInvitation" ORDER BY role',
      );
      expect(members.map(({ role }) => role).sort()).toEqual([...supportedRoles].sort());
      expect(invitations.map(({ role }) => role).sort()).toEqual([...supportedRoles].sort());
    } finally {
      await destroyFixture(fixture, client);
    }
  }, 60_000);

  it.each([
    { memberRole: 'owner', invitationRole: 'unsupported-role', table: 'WorkspaceInvitation' },
    { memberRole: 'unsupported-role', invitationRole: 'owner', table: 'WorkspaceMember' },
  ])('fails the real migration when $table contains an unsupported role', async ({ memberRole, invitationRole }) => {
    const fixture = createMigrationFixture();
    let client: PrismaClient | undefined;
    try {
      deploy(fixture.schema, fixture.url);
      client = new PrismaClient({ datasourceUrl: fixture.url });
      await insertLegacyRolePair(client, memberRole, invitationRole);
      await client.$disconnect();
      client = undefined;
      cpSync(join(migrationsRoot, roleMigration), join(fixture.directory, 'migrations', roleMigration), { recursive: true });
      expect(() => deploy(fixture.schema, fixture.url)).toThrow();
    } finally {
      await destroyFixture(fixture, client);
    }
  }, 60_000);
});
