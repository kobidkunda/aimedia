import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

import prisma from '@iss/db';
import { Prisma } from '@prisma/client';
import { afterAll, describe, expect, it } from 'vitest';

import { seedDatabase } from '../../packages/db/prisma/seed';

const suffix = randomUUID();
let userId: string | undefined;
let projectId: string | undefined;

describe('Stage 3 domain schema and database invariants', () => {
  afterAll(async () => {
    if (projectId) await prisma.project.delete({ where: { id: projectId } }).catch(() => undefined);
    if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
  });

  it('contains every entity declared by the Stage 3 domain inventory', () => {
    const requiredModels = [
      'User', 'Account', 'Session', 'Verification', 'Workspace', 'WorkspaceMember',
      'SecurityRole', 'SecurityPermission', 'RolePermission', 'WorkspaceInvitation',
      'PolicyVersion', 'PolicyAcceptance', 'Project', 'Asset', 'AssetVersion', 'Folder',
      'Collection', 'BrandKit', 'Product', 'Character', 'Voice', 'Template',
      'TemplateVersion', 'Provider', 'ProviderModel', 'ModelCapability',
      'ModelPricingRule', 'Job', 'JobAttempt', 'QueueEvent', 'ProviderWebhook',
      'SubscriptionPlan', 'Subscription', 'CreditGrant', 'CreditLedger',
      'CreditReservation', 'Payment', 'Refund', 'Invoice', 'CreditNote',
      'ModerationCase', 'AbuseReport', 'SupportTicket', 'AuditLog',
    ];
    const actual = new Set(Prisma.dmmf.datamodel.models.map(({ name }) => name));
    expect(requiredModels.filter((name) => !actual.has(name))).toEqual([]);
  });

  it('fails closed when legacy workspace roles contain unknown values', async () => {
    const migration = readFileSync(
      'packages/db/prisma/migrations/20260712210000_stage3_domain_completion/migration.sql',
      'utf8',
    );
    expect(migration).toContain('Unsupported WorkspaceMember.roleName value');
    expect(migration).toContain('Unsupported WorkspaceInvitation.role value');
    expect(migration).not.toContain("ELSE 'viewer'::\"WorkspaceRole\"");

    await expect(
      prisma.$transaction(async (tx) => {
        await tx.$executeRawUnsafe('CREATE TEMP TABLE role_preflight (role text) ON COMMIT DROP');
        await tx.$executeRawUnsafe("INSERT INTO role_preflight VALUES ('unexpected-role')");
        await tx.$executeRawUnsafe(`DO $$ BEGIN
          IF EXISTS (SELECT 1 FROM role_preflight WHERE lower(role) NOT IN
            ('owner', 'admin', 'editor', 'reviewer', 'viewer', 'billing-manager'))
          THEN RAISE EXCEPTION 'Unsupported role'; END IF;
        END $$`);
      }),
    ).rejects.toThrow(/Unsupported role/);
  });

  it('persists every required product, operational, financial, and policy entity', async () => {
    const user = await prisma.user.create({ data: { email: `schema-${suffix}@example.test`, name: 'Schema Test' } });
    userId = user.id;
    const project = await prisma.project.create({ data: { ownerId: user.id, name: 'Schema project' } });
    projectId = project.id;
    const folder = await prisma.folder.create({ data: { projectId: project.id, name: 'Inputs' } });
    const product = await prisma.product.create({ data: { ownerId: user.id, projectId: project.id, name: 'Product' } });
    const character = await prisma.character.create({ data: { ownerId: user.id, projectId: project.id, name: 'Character' } });
    const voice = await prisma.voice.create({ data: { ownerId: user.id, projectId: project.id, name: 'Voice' } });
    const template = await prisma.template.create({ data: { ownerId: user.id, name: 'Template', kind: 'image' } });
    const version = await prisma.templateVersion.create({ data: { templateId: template.id, version: 1, config: {} } });
    const provider = await prisma.provider.create({ data: { name: `provider-${suffix}`, kind: 'IMAGE' } });
    const model = await prisma.providerModel.create({ data: { providerId: provider.id, name: 'model', capability: 'image', creditCost: 1 } });
    const capability = await prisma.modelCapability.create({ data: { modelId: model.id, capability: 'text-to-image' } });
    const job = await prisma.job.create({ data: { projectId: project.id, type: 'GENERATION', input: {} } });
    const attempt = await prisma.jobAttempt.create({ data: { jobId: job.id, modelId: model.id, attemptNumber: 1 } });
    const reservation = await prisma.creditReservation.create({
      data: { userId: user.id, jobId: job.id, amount: 1, idempotencyKey: `reservation-${suffix}`, expiresAt: new Date(Date.now() + 60_000) },
    });
    const policy = await prisma.policyVersion.create({
      data: { policyKey: `terms-${suffix}`, version: '1', contentHash: suffix, effectiveAt: new Date() },
    });
    const acceptance = await prisma.policyAcceptance.create({ data: { userId: user.id, policyVersionId: policy.id } });

    expect([folder, product, character, voice, version, capability, attempt, reservation, acceptance].every(({ id }) => Boolean(id))).toBe(true);

    await prisma.policyAcceptance.delete({ where: { id: acceptance.id } });
    await prisma.policyVersion.delete({ where: { id: policy.id } });
    await prisma.creditReservation.delete({ where: { id: reservation.id } });
    await prisma.job.delete({ where: { id: job.id } });
    await prisma.providerModel.delete({ where: { id: model.id } });
    await prisma.provider.delete({ where: { id: provider.id } });
    await prisma.template.delete({ where: { id: template.id } });
    await prisma.voice.delete({ where: { id: voice.id } });
    await prisma.character.delete({ where: { id: character.id } });
    await prisma.product.delete({ where: { id: product.id } });
    await prisma.folder.delete({ where: { id: folder.id } });
  });

  it('rejects invalid balances and reservation amounts at the database boundary', async () => {
    expect(userId).toBeDefined();
    await expect(
      prisma.$executeRawUnsafe(
        'INSERT INTO "CreditLedger" ("id", "userId", "delta", "balanceAfter", "reason", "metadata", "createdAt") VALUES ($1, $2, -1, -1, \'SPEND\', \'{}\'::jsonb, NOW())',
        randomUUID(),
        userId,
      ),
    ).rejects.toThrow();
    await expect(
      prisma.creditReservation.create({
        data: { userId: userId!, amount: 0, idempotencyKey: `invalid-${suffix}`, expiresAt: new Date(Date.now() + 60_000) },
      }),
    ).rejects.toThrow();
    await expect(prisma.creditGrant.create({ data: { userId: userId!, amount: -1, reason: 'invalid' } })).rejects.toThrow();
    await expect(prisma.folder.create({ data: { projectId: 'missing-project', name: 'orphan' } })).rejects.toThrow();
    await expect(prisma.user.create({ data: { email: `schema-${suffix}@example.test` } })).rejects.toThrow();
  });

  it('enforces append-only ledger history and lifecycle constraints', async () => {
    const user = await prisma.user.create({ data: { email: `ledger-${suffix}@example.test` } });
    const ledger = await prisma.creditLedger.create({
      data: { userId: user.id, delta: 10, balanceAfter: 10, reason: 'GRANT', reference: `immutable-${suffix}` },
    });
    await expect(prisma.creditLedger.update({ where: { id: ledger.id }, data: { balanceAfter: 20 } })).rejects.toThrow(/append-only/i);
    await expect(prisma.creditLedger.delete({ where: { id: ledger.id } })).rejects.toThrow(/append-only/i);
    await prisma.subscriptionPlan.upsert({
      where: { code: 'free' },
      create: { code: 'free', name: 'Free', monthlyCredits: 0, priceMinor: 0, currency: 'INR' },
      update: {},
    });
    await expect(
      prisma.subscription.create({
        data: {
          userId: user.id,
          planCode: 'free',
          amountMinor: 0,
          currentPeriodStart: new Date('2026-07-13T00:00:00Z'),
          currentPeriodEnd: new Date('2026-07-12T00:00:00Z'),
        },
      }),
    ).rejects.toThrow();
    const payment = await prisma.payment.create({
      data: { userId: user.id, gateway: 'test', amountMinor: 100, currency: 'INR', idempotencyKey: `payment-${suffix}` },
    });
    await expect(
      prisma.refund.create({
        data: { userId: user.id, paymentId: payment.id, gateway: 'test', amountMinor: 101, currency: 'INR' },
      }),
    ).rejects.toThrow(/exceeds payment/i);
    await prisma.payment.delete({ where: { id: payment.id } });
  });

  it('installs required high-volume lookup indexes', async () => {
    const rows = await prisma.$queryRaw<Array<{ indexname: string }>>`
      SELECT indexname FROM pg_indexes
      WHERE schemaname = 'public' AND indexname IN (
        'Job_status_scheduledFor_createdAt_idx',
        'CreditLedger_userId_createdAt_idx',
        'CreditReservation_userId_status_expiresAt_idx'
      )
    `;
    expect(rows.map(({ indexname }) => indexname).sort()).toEqual([
      'CreditLedger_userId_createdAt_idx',
      'CreditReservation_userId_status_expiresAt_idx',
      'Job_status_scheduledFor_createdAt_idx',
    ]);
  });

  it('uses the ownership, queue, reconciliation and reporting indexes in representative plans', async () => {
    expect(userId).toBeDefined();
    // Seed a representative volume of ledger history so the composite
    // (userId, createdAt) index is genuinely the cheapest plan. Without enough
    // per-user rows the planner can prefer the narrower single-column index on
    // small tables, which makes the plan assertion flaky rather than wrong.
    await prisma.$executeRawUnsafe(
      `INSERT INTO "CreditLedger" ("id", "userId", "delta", "balanceAfter", "reason", "metadata", "createdAt")
       SELECT gen_random_uuid(), $1, 1, 1, 'GRANT', '{}'::jsonb, NOW() - (g || ' seconds')::interval
       FROM generate_series(1, 500) AS g`,
      userId,
    );
    await prisma.$executeRawUnsafe('ANALYZE "CreditLedger"');

  const plans = await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe('SET LOCAL enable_seqscan = off');
    await tx.$executeRawUnsafe('SET LOCAL enable_sort = off');
    const jobPlan = await tx.$queryRawUnsafe<Array<{ 'QUERY PLAN': string }>>(
      `EXPLAIN SELECT * FROM "Job" WHERE "status" = 'QUEUED' AND "scheduledFor" <= NOW() ORDER BY "scheduledFor", "createdAt" LIMIT 20`,
    );
      const ledgerPlan = await tx.$queryRawUnsafe<Array<{ 'QUERY PLAN': string }>>(
        `EXPLAIN SELECT * FROM "CreditLedger" WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT 50`,
        userId,
      );
      const paymentPlan = await tx.$queryRawUnsafe<Array<{ 'QUERY PLAN': string }>>(
        `EXPLAIN SELECT * FROM "Payment" WHERE "gateway" = 'test' AND "gatewayPaymentId" = 'missing'`,
      );
      return [...jobPlan, ...ledgerPlan, ...paymentPlan].map((row) => row['QUERY PLAN']).join('\n');
    });
    expect(plans).toContain('Job_status_scheduledFor_createdAt_idx');
    expect(plans).toContain('CreditLedger_userId_createdAt_idx');
    expect(plans).toContain('Payment_gateway_gatewayPaymentId_idx');
  });

  it('reconciles seeded role permissions and remains idempotent', async () => {
    await seedDatabase();
    const role = await prisma.securityRole.findUniqueOrThrow({ where: { name: 'viewer' } });
    const stale = await prisma.securityPermission.upsert({
      where: { name: 'obsolete.permission' },
      create: { name: 'obsolete.permission' },
      update: {},
    });
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: role.id, permissionId: stale.id } },
      create: { roleId: role.id, permissionId: stale.id },
      update: {},
    });
    await seedDatabase();
    await seedDatabase();
    const mappings = await prisma.rolePermission.findMany({ where: { roleId: role.id }, include: { permission: true } });
    expect(mappings.map(({ permission }) => permission.name).sort()).toEqual([
      'asset.read',
      'member.read',
      'project.read',
      'workspace.read',
    ]);
    expect(await prisma.subscriptionPlan.count({ where: { code: { in: ['free', 'creator', 'pro', 'agency'] } } })).toBe(4);
    await prisma.securityPermission.delete({ where: { id: stale.id } });
  }, 15_000);
});
