import { encryptSecret } from '@iss/security';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

import prisma from '../src/index.js';

const plans = [
  {
    code: 'free',
    name: 'Free',
    monthlyCredits: 20,
    priceMinor: 0,
    annualCredits: 240,
    annualPriceMinor: 0,
    position: 0,
  },
  {
    code: 'creator',
    name: 'Creator',
    monthlyCredits: 1_000,
    priceMinor: 1_99900,
    annualCredits: 12_000,
    annualPriceMinor: 19_99000,
    position: 10,
  },
  {
    code: 'pro',
    name: 'Pro',
    monthlyCredits: 3_000,
    priceMinor: 4_99900,
    annualCredits: 36_000,
    annualPriceMinor: 49_99000,
    position: 20,
  },
  {
    code: 'agency',
    name: 'Agency',
    monthlyCredits: 10_000,
    priceMinor: 14_99900,
    annualCredits: 120_000,
    annualPriceMinor: 149_99000,
    position: 30,
  },
] as const;

export const workspaceRolePermissions = {
  owner: [
    'workspace.read',
    'workspace.manage',
    'member.read',
    'member.invite',
    'member.manage',
    'project.read',
    'project.write',
    'project.delete',
    'asset.read',
    'asset.write',
    'asset.delete',
    'review.comment',
    'billing.read',
    'billing.manage',
  ],
  admin: [
    'workspace.read',
    'workspace.manage',
    'member.read',
    'member.invite',
    'member.manage',
    'project.read',
    'project.write',
    'project.delete',
    'asset.read',
    'asset.write',
    'asset.delete',
    'review.comment',
    'billing.read',
  ],
  editor: [
    'workspace.read',
    'member.read',
    'project.read',
    'project.write',
    'asset.read',
    'asset.write',
    'review.comment',
  ],
  reviewer: ['workspace.read', 'member.read', 'project.read', 'asset.read', 'review.comment'],
  viewer: ['workspace.read', 'member.read', 'project.read', 'asset.read'],
  'billing-manager': [
    'workspace.read',
    'member.read',
    'project.read',
    'billing.read',
    'billing.manage',
  ],
} as const;

export async function seedDatabase(client = prisma) {
  await client.$transaction(async (tx) => {
    // Concurrent integration workers reconcile the same canonical join rows.
    // Serialize that work to prevent role-permission lock-order deadlocks.
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(735_102_401)');

    for (const plan of plans) {
      await tx.subscriptionPlan.upsert({
        where: { code: plan.code },
        create: { ...plan, currency: 'INR' },
        update: { ...plan },
      });
    }

    for (const [roleName, permissions] of Object.entries(workspaceRolePermissions)) {
      const role = await tx.securityRole.upsert({
        where: { name: roleName },
        create: { name: roleName },
        update: {},
      });
      await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
      for (const permissionName of permissions) {
        const permission = await tx.securityPermission.upsert({
          where: { name: permissionName },
          create: { name: permissionName },
          update: {},
        });
        await tx.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
          create: { roleId: role.id, permissionId: permission.id },
          update: {},
        });
      }
    }

    const policyBody =
      'ISS development privacy policy fixture; replace through a versioned production migration.';
    await tx.policyVersion.upsert({
      where: { policyKey_version: { policyKey: 'privacy', version: 'dev-1' } },
      create: {
        policyKey: 'privacy',
        version: 'dev-1',
        contentHash: createHash('sha256').update(policyBody).digest('hex'),
        effectiveAt: new Date('2026-07-12T00:00:00.000Z'),
      },
      update: {},
    });

    // Seed Mock OpenAI Provider and Models
    const encryptionKey =
      process.env.ENCRYPTION_KEY_BASE64 || Buffer.alloc(32, 1).toString('base64');
    const encryptedApiKey = encryptSecret('mock-openai-secret-key-2026', encryptionKey);

    const provider = await tx.provider.upsert({
      where: { id: 'mock-openai-provider-id' },
      create: {
        id: 'mock-openai-provider-id',
        name: 'Mock OpenAI Provider',
        kind: 'LLM',
        enabled: true,
        baseUrl: 'http://127.0.0.1:4000/v1',
        encryptedApiKey: encryptedApiKey,
        authType: 'bearer',
        customHeaders: {},
        timeoutMs: 30000,
        maxRetries: 1,
      },
      update: {
        name: 'Mock OpenAI Provider',
        kind: 'LLM',
        enabled: true,
        baseUrl: 'http://127.0.0.1:4000/v1',
        encryptedApiKey: encryptedApiKey,
        authType: 'bearer',
      },
    });

    const modelSpecs = [
      {
        name: 'gpt-4o-mini',
        capability: 'text_generation',
        cost: 1,
        providerConfig: { kind: 'openai-compatible', responseMapping: { outputPath: 'text' } },
      },
      {
        name: 'dall-e-3',
        capability: 'text_to_image',
        cost: 5,
        providerConfig: { kind: 'openai-compatible' },
      },
      {
        name: 'mock-video-model',
        capability: 'text_to_video',
        cost: 20,
        providerConfig: { kind: 'openai-compatible' },
      },
      {
        name: 'mock-watermark-remove',
        capability: 'remove_visible_watermark',
        cost: 6,
        providerConfig: { kind: 'openai-compatible' },
      },
      {
        name: 'mock-audio-model',
        capability: 'text_to_audio',
        cost: 12,
        providerConfig: { kind: 'openai-compatible' },
      },
    ];

    for (const spec of modelSpecs) {
      await tx.providerModel.upsert({
        where: { providerId_name: { providerId: provider.id, name: spec.name } },
        create: {
          providerId: provider.id,
          name: spec.name,
          capability: spec.capability,
          creditCost: spec.cost,
          enabled: true,
          config: {
            providerCostMinor: spec.cost * 10,
            infraCostMinor: 1,
            creditValueMinor: 10,
            minimumMarginMinor: 2,
            grossMarginMinor: spec.cost * 10 - 2,
            marginOverride: true,
            provider: spec.providerConfig,
          },
        },
        update: {
          capability: spec.capability,
          creditCost: spec.cost,
          enabled: true,
          config: {
            providerCostMinor: spec.cost * 10,
            infraCostMinor: 1,
            creditValueMinor: 10,
            minimumMarginMinor: 2,
            grossMarginMinor: spec.cost * 10 - 2,
            marginOverride: true,
            provider: spec.providerConfig,
          },
        },
      });
    }
  }, { timeout: 30000 });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedDatabase()
    .catch((error) => {
      console.error('Database seed failed', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
