import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHmac } from 'node:crypto';

const prismaMock = vi.hoisted(() => ({
  job: { create: vi.fn(), findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
  queueOutbox: { create: vi.fn(), update: vi.fn() },
  paymentWebhookEvent: { create: vi.fn() },
  provider: { create: vi.fn(), findMany: vi.fn() },
  providerModel: { create: vi.fn(), findMany: vi.fn() },
  user: { create: vi.fn(), findMany: vi.fn(), findUnique: vi.fn() },
  subscription: { findUnique: vi.fn(), update: vi.fn() },
  subscriptionPlan: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
  project: { create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
  asset: { create: vi.fn(), findMany: vi.fn() },
  invoice: { create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
  auditLog: { create: vi.fn(), findMany: vi.fn() },
  creditLedger: { create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
  workspaceMember: { findMany: vi.fn() },
  $transaction: vi.fn(async (callback) => callback(prismaMock)),
  $executeRaw: vi.fn(),
  $queryRaw: vi.fn(),
}));

const queueMock = vi.hoisted(() => ({
  enqueue: vi.fn(),
  QueueName: { generation: 'generation' },
}));

const providersMock = vi.hoisted(() => ({
  validateProviderRequest: vi.fn((input) => input),
  getProvider: vi.fn(() => ({
    health: vi.fn(async () => ({ provider: 'mock', ok: true, latencyMs: 1 })),
  })),
}));

const billingMock = vi.hoisted(() => ({
  getCreditBalance: vi.fn(async () => 42),
}));

const authzMock = vi.hoisted(() => ({
  authorizeProject: vi.fn(),
  authorizeAsset: vi.fn(),
  authorizeJob: vi.fn(),
  requireWorkspaceCapability: vi.fn(),
  workspaceAuthorizer: { hasCapability: vi.fn() },
  replaceRolePermissions: vi.fn(),
  ResourceNotFoundError: class ResourceNotFoundError extends Error { status = 404; code = 'RESOURCE_NOT_FOUND'; },
  WorkspaceAuthorizationError: class WorkspaceAuthorizationError extends Error { status = 403; code = 'WORKSPACE_PERMISSION_DENIED'; },
}));

const testIdentityResolver = (request: Request, body?: Record<string, unknown> | null) => {
  const requestUrl = (request as Request & { nextUrl?: URL }).nextUrl ?? new URL(request.url);
  if (requestUrl.pathname.startsWith('/api/admin/')) {
    return { id: 'admin_1', role: 'ADMIN', fromSession: false } as const;
  }
  const bodyId = typeof body?.userId === 'string' ? body.userId : undefined;
  const queryId = requestUrl.searchParams.get('userId') ?? undefined;
  const id = bodyId ?? queryId;
  return id ? { id, role: 'USER', fromSession: false } as const : null;
};

vi.mock('@iss/db', () => ({ default: prismaMock }));
vi.mock('@iss/queue', () => queueMock);
vi.mock('@iss/providers', () => providersMock);
vi.mock('@iss/billing', async (importOriginal) => ({ ...(await importOriginal<typeof import('@iss/billing')>()), ...billingMock }));
vi.mock('@iss/auth', async (importOriginal) => ({ ...(await importOriginal<typeof import('@iss/auth')>()), ...authzMock }));
vi.mock('@iss/auth/dist/resource-authorization.js', () => authzMock);
vi.mock('@iss/auth/dist/workspace-authorization.js', () => authzMock);

describe('api routes', () => {
  beforeAll(async () => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    installApiAuthTestResolver(testIdentityResolver);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.project.findFirst.mockReset();
    prismaMock.job.findMany.mockReset();
    prismaMock.creditLedger.findMany.mockReset();
    prismaMock.creditLedger.findFirst.mockReset();
    prismaMock.creditLedger.create.mockReset();
    prismaMock.auditLog.create.mockReset();
    authzMock.authorizeProject.mockReset();
    authzMock.requireWorkspaceCapability.mockReset();
    authzMock.workspaceAuthorizer.hasCapability.mockReset();
    authzMock.authorizeProject.mockResolvedValue({ id: 'project_1' });
    authzMock.requireWorkspaceCapability.mockResolvedValue({ roleName: 'owner' });
    authzMock.workspaceAuthorizer.hasCapability.mockResolvedValue(true);
    authzMock.replaceRolePermissions.mockResolvedValue({ roleName: 'viewer', authorizationVersion: 2, permissions: ['asset.read', 'project.read', 'workspace.read'] });
    prismaMock.workspaceMember.findMany.mockResolvedValue([]);
    prismaMock.user.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
      where.id === 'admin_1' ? { id: 'admin_1', email: 'admin@example.test', name: 'Admin', role: 'ADMIN', banned: false } :
        { id: where.id, email: 'user@example.test', name: 'User', role: 'USER', banned: false });
    prismaMock.queueOutbox.create.mockResolvedValue({ id: 'outbox-1' });
    prismaMock.queueOutbox.update.mockResolvedValue({ id: 'outbox-1' });
    queueMock.enqueue.mockResolvedValue({ id: 'queued-1' });
  });

  it('denies a stale ADMIN session after authoritative database demotion', async () => {
    const { PUT } = await import('../../applications/web/src/app/api/admin/roles/[roleName]/permissions/route.js');
    prismaMock.user.findUnique.mockResolvedValueOnce({ id: 'admin_1', role: 'USER', banned: false });
    const response = await PUT(new Request('http://localhost/api/admin/roles/viewer/permissions', {
      method: 'PUT', body: JSON.stringify({ permissions: ['workspace.read'] }),
    }), { params: Promise.resolve({ roleName: 'viewer' }) });
    expect(response.status).toBe(403);
    expect(authzMock.replaceRolePermissions).not.toHaveBeenCalled();
  });

  it('allows only a system admin to replace role permissions with the authenticated actor', async () => {
    const { PUT } = await import('../../applications/web/src/app/api/admin/roles/[roleName]/permissions/route.js');
    const response = await PUT(new Request('http://localhost/api/admin/roles/viewer/permissions', { method: 'PUT', body: JSON.stringify({ permissions: ['workspace.read', 'project.read', 'asset.read'] }) }), { params: Promise.resolve({ roleName: 'viewer' }) });
    expect(response.status).toBe(200);
    expect(authzMock.replaceRolePermissions).toHaveBeenCalledWith({ actorId: 'admin_1', roleName: 'viewer', permissions: ['workspace.read', 'project.read', 'asset.read'] });
  });

  it.each([
    [null, 401],
    [{ id: 'owner_1', role: 'USER', fromSession: false }, 403],
  ])('rejects non-system-admin permission administration', async (identity, status) => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    const { PUT } = await import('../../applications/web/src/app/api/admin/roles/[roleName]/permissions/route.js');
    installApiAuthTestResolver(() => identity);
    try {
      const response = await PUT(new Request('http://localhost/api/admin/roles/viewer/permissions', { method: 'PUT', body: JSON.stringify({ permissions: ['workspace.read'] }) }), { params: Promise.resolve({ roleName: 'viewer' }) });
      expect(response.status).toBe(status);
      expect(authzMock.replaceRolePermissions).not.toHaveBeenCalled();
    } finally { installApiAuthTestResolver(testIdentityResolver); }
  });

  it('uses the authenticated actor and project capability before creating a job', async () => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    const { POST } = await import('../../applications/web/src/app/api/jobs/route.js');
    installApiAuthTestResolver(() => ({ id: 'session-user', role: 'USER', fromSession: false }));
    authzMock.authorizeProject.mockResolvedValueOnce({ id: 'project-1', workspaceId: 'workspace-1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([{ creditCost: 8 }]);
    prismaMock.job.create.mockResolvedValueOnce({ id: 'job-1', projectId: 'project-1', status: 'QUEUED', type: 'GENERATION', modelId: 'mock', costCredits: 8, createdAt: new Date() });
    try {
      const response = await POST(new Request('http://localhost/api/jobs', { method: 'POST', body: JSON.stringify({ projectId: 'project-1', prompt: 'hello', modelId: 'mock' }) }) as never);
      expect(response.status).toBe(201);
      expect(authzMock.authorizeProject).toHaveBeenCalledWith('session-user', 'project-1', 'project.write');
      expect(queueMock.enqueue).toHaveBeenCalledWith('generation', 'generate', {
        jobId: 'job-1',
        authorization: expect.objectContaining({ context: expect.objectContaining({
          actorId: 'session-user', workspaceId: 'workspace-1', resourceId: 'job-1', capability: 'project.write', version: 1,
        }), signature: expect.any(String) }),
      }, { jobId: 'outbox-outbox-1-attempt-0' });
    } finally { installApiAuthTestResolver(testIdentityResolver); }
  });

  it('maps cross-workspace project denial to 404 without job or queue side effects', async () => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    const { POST } = await import('../../applications/web/src/app/api/jobs/route.js');
    installApiAuthTestResolver(() => ({ id: 'session-user', role: 'USER', fromSession: false }));
    authzMock.authorizeProject.mockRejectedValueOnce(Object.assign(new Error('hidden'), { status: 404, code: 'RESOURCE_NOT_FOUND' }));
    try {
      const response = await POST(new Request('http://localhost/api/jobs', { method: 'POST', body: JSON.stringify({ projectId: 'foreign-project', prompt: 'hello', modelId: 'mock' }) }) as never);
      expect(response.status).toBe(404);
      expect(prismaMock.job.create).not.toHaveBeenCalled();
      expect(queueMock.enqueue).not.toHaveBeenCalled();
    } finally { installApiAuthTestResolver(testIdentityResolver); }
  });

  it('returns 401 from every protected application API without invoking side effects', async () => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    const [{ GET: projectsGet, POST: projectsPost }, { GET: assetsGet, POST: assetsPost }, { GET: jobsGet, POST: jobsPost }, { GET: creditsGet }, { GET: invoicesGet, POST: invoicesPost }, { POST: paymentsPost }] = await Promise.all([
      import('../../applications/web/src/app/api/projects/route.js'),
      import('../../applications/web/src/app/api/assets/route.js'),
      import('../../applications/web/src/app/api/jobs/route.js'),
      import('../../applications/web/src/app/api/billing/credits/route.js'),
      import('../../applications/web/src/app/api/billing/invoices/route.js'),
      import('../../applications/web/src/app/api/billing/payments/route.js'),
    ]);
    installApiAuthTestResolver(undefined);
    try {
      const responses = await Promise.all([
        projectsGet(new Request('http://localhost/api/projects')),
        projectsPost(new Request('http://localhost/api/projects', { method: 'POST', body: '{}' })),
        assetsGet(new Request('http://localhost/api/assets?projectId=project-1')),
        assetsPost(new Request('http://localhost/api/assets', { method: 'POST', body: '{}' }) as never),
        jobsGet(new Request('http://localhost/api/jobs')),
        jobsPost(new Request('http://localhost/api/jobs', { method: 'POST', body: '{}' })),
        creditsGet(new Request('http://localhost/api/billing/credits?workspaceId=workspace-1')),
        invoicesGet(new Request('http://localhost/api/billing/invoices?workspaceId=workspace-1')),
        invoicesPost(new Request('http://localhost/api/billing/invoices', { method: 'POST', body: '{}' })),
        paymentsPost(new Request('http://localhost/api/billing/payments', { method: 'POST', body: '{}' })),
      ]);
      expect(responses.map(({ status }) => status)).toEqual([401, 401, 401, 401, 401, 401, 401, 401, 401, 401]);
      expect(prismaMock.project.create).not.toHaveBeenCalled();
      expect(prismaMock.asset.create).not.toHaveBeenCalled();
      expect(prismaMock.job.create).not.toHaveBeenCalled();
      expect(prismaMock.creditLedger.create).not.toHaveBeenCalled();
      expect(queueMock.enqueue).not.toHaveBeenCalled();
    } finally { installApiAuthTestResolver(testIdentityResolver); }
  });

  it.each(['viewer', 'editor'])('denies %s billing management independently with no side effects', async (role) => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    const { POST } = await import('../../applications/web/src/app/api/billing/invoices/route.js');
    installApiAuthTestResolver(() => ({ id: 'user_1', role, fromSession: false }));
    authzMock.requireWorkspaceCapability.mockRejectedValueOnce(Object.assign(new Error('denied'), { status: 403, code: 'WORKSPACE_PERMISSION_DENIED' }));
    try {
      const response = await POST(new Request('http://localhost/api/billing/invoices', { method: 'POST', body: JSON.stringify({ workspaceId: 'workspace_1', userId: 'user_1', amountMinor: 100, currency: 'USD', lines: [{ label: 'x' }] }) }));
      expect(response.status).toBe(404);
      expect(authzMock.requireWorkspaceCapability).toHaveBeenCalledWith('user_1', 'workspace_1', 'billing.manage');
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
      expect(prismaMock.invoice.create).not.toHaveBeenCalled();
      expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
    } finally { installApiAuthTestResolver(testIdentityResolver); }
  });

  it('allows a billing manager to read billing and manage invoices', async () => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    const { GET: creditsGet } = await import('../../applications/web/src/app/api/billing/credits/route.js');
    const { GET: invoicesGet, POST: invoicesPost } = await import('../../applications/web/src/app/api/billing/invoices/route.js');
    installApiAuthTestResolver(() => ({ id: 'billing-manager', role: 'billing-manager', fromSession: false }));
    prismaMock.creditLedger.findMany.mockResolvedValueOnce([]);
    prismaMock.invoice.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
    prismaMock.invoice.create.mockResolvedValueOnce({ id: 'invoice_1', userId: 'billing-manager', number: 'ISS-2026-0001', amountMinor: 100, currency: 'USD', financialYear: '2026-27', sequence: 1, pdfStorageKey: null, metadata: {}, createdAt: new Date() });
    try {
      expect((await creditsGet(new Request('http://localhost/api/billing/credits?workspaceId=workspace_1'))).status).toBe(200);
      expect((await invoicesGet(new Request('http://localhost/api/billing/invoices?workspaceId=workspace_1&userId=billing-manager'))).status).toBe(200);
      const invoiceResponse = await invoicesPost(new Request('http://localhost/api/billing/invoices', { method: 'POST', body: JSON.stringify({ workspaceId: 'workspace_1', userId: 'billing-manager', amountMinor: 100, currency: 'USD', lines: [{ label: 'x' }] }) }));
      expect(invoiceResponse.status).toBe(201);
      expect(authzMock.requireWorkspaceCapability).toHaveBeenCalledWith('billing-manager', 'workspace_1', 'billing.read');
      expect(authzMock.requireWorkspaceCapability).toHaveBeenCalledWith('billing-manager', 'workspace_1', 'billing.manage');
    } finally { installApiAuthTestResolver(testIdentityResolver); }
  });

  it('filters project and job GET lists to capability-bearing workspaces', async () => {
    const { GET: projectsGet } = await import('../../applications/web/src/app/api/projects/route.js');
    const { GET: jobsGet } = await import('../../applications/web/src/app/api/jobs/route.js');
    prismaMock.workspaceMember.findMany.mockResolvedValue([{ workspaceId: 'foreign-workspace' }]);
    authzMock.workspaceAuthorizer.hasCapability.mockResolvedValue(false);
    prismaMock.project.findMany.mockResolvedValueOnce([]);
    prismaMock.job.findMany.mockResolvedValueOnce([]);
    expect((await projectsGet(new Request('http://localhost/api/projects?userId=user_1'))).status).toBe(200);
    expect((await jobsGet(new Request('http://localhost/api/jobs?userId=user_1'))).status).toBe(200);
    expect(prismaMock.project.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { OR: [{ ownerId: 'user_1' }, { workspaceId: { in: [] } }] } }));
    expect(prismaMock.job.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { project: { OR: [{ ownerId: 'user_1' }, { workspaceId: { in: [] } }] } } }));
  });

  it.each(['foreign', 'missing'])('returns opaque 404 for %s workspace project POST before mutation', async (workspaceId) => {
    const { POST } = await import('../../applications/web/src/app/api/projects/route.js');
    authzMock.requireWorkspaceCapability.mockRejectedValueOnce(Object.assign(new Error('denied'), { status: 403, code: 'WORKSPACE_PERMISSION_DENIED' }));
    const response = await POST(new Request('http://localhost/api/projects', { method: 'POST', body: JSON.stringify({ userId: 'user_1', workspaceId, name: 'Nope' }) }));
    expect(response.status).toBe(404);
    expect(authzMock.requireWorkspaceCapability).toHaveBeenCalledWith('user_1', workspaceId, 'project.write');
    expect(prismaMock.project.create).not.toHaveBeenCalled();
    expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
  });

  it('returns opaque 404 for denied asset GET before database listing', async () => {
    const { GET } = await import('../../applications/web/src/app/api/assets/route.js');
    authzMock.authorizeProject.mockRejectedValueOnce(Object.assign(new Error('hidden'), { status: 404, code: 'RESOURCE_NOT_FOUND' }));
    const response = await GET(new Request('http://localhost/api/assets?projectId=foreign-project&userId=user_1'));
    expect(response.status).toBe(404);
    expect(authzMock.authorizeProject).toHaveBeenCalledWith('user_1', 'foreign-project', 'project.read');
    expect(prismaMock.asset.findMany).not.toHaveBeenCalled();
  });

  it('rejects forged payment bodies without mutations', async () => {
    const { POST } = await import('../../applications/web/src/app/api/billing/payments/route.js');
    const response = await POST(new Request('http://localhost/api/billing/payments', { method: 'POST', body: JSON.stringify({ workspaceId: 'workspace_1', userId: 'user_1', gateway: 'gateway', eventId: 'event', credits: 10, amountMinor: 99, currency: 'USD' }) }));
    expect(response.status).toBe(401);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
    expect(prismaMock.creditLedger.create).not.toHaveBeenCalled();
    expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
  });

  it.each([
    ['credits GET', async () => (await import('../../applications/web/src/app/api/billing/credits/route.js')).GET(new Request('http://localhost/api/billing/credits?workspaceId=foreign'))],
    ['invoices GET', async () => (await import('../../applications/web/src/app/api/billing/invoices/route.js')).GET(new Request('http://localhost/api/billing/invoices?workspaceId=foreign&userId=user_1'))],
    ['invoices POST', async () => (await import('../../applications/web/src/app/api/billing/invoices/route.js')).POST(new Request('http://localhost/api/billing/invoices', { method: 'POST', body: JSON.stringify({ workspaceId: 'foreign', userId: 'user_1', amountMinor: 100, currency: 'USD', lines: [{ label: 'x' }] }) }))],
  ])('returns opaque 404 for cross-workspace %s without side effects', async (_name, invoke) => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    installApiAuthTestResolver(() => ({ id: 'user_1', role: 'USER', fromSession: false }));
    authzMock.requireWorkspaceCapability.mockRejectedValueOnce(Object.assign(new Error('denied'), { status: 403, code: 'WORKSPACE_PERMISSION_DENIED' }));
    try {
      const response = await invoke();
      expect(response.status).toBe(404);
      expect(prismaMock.invoice.create).not.toHaveBeenCalled();
      expect(prismaMock.creditLedger.create).not.toHaveBeenCalled();
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
      expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
    } finally { installApiAuthTestResolver(testIdentityResolver); }
  });

  it('creates generation jobs and enqueues work', async () => {
    const { POST } = await import('../../applications/web/src/app/api/jobs/route.js');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1', ownerId: 'user_1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_1', name: 'mock', creditCost: 8, enabled: true },
    ]);
    prismaMock.job.findMany.mockResolvedValueOnce([]);
    prismaMock.job.create.mockResolvedValueOnce({
      id: 'job_1',
      projectId: 'project_1',
      status: 'QUEUED',
      type: 'GENERATION',
      modelId: 'mock',
      costCredits: 8,
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const response = await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_1',
          prompt: 'make mountains',
          modelId: 'mock',
        }),
      }) as never,
    );

    expect(response.status).toBe(201);
    expect(providersMock.validateProviderRequest).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: 'make mountains', userId: 'user_1', projectId: 'project_1' }),
    );
    expect(prismaMock.job.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          projectId: 'project_1',
          status: 'QUEUED',
          type: 'GENERATION',
          modelId: 'mock',
          costCredits: 8,
        }),
      }),
    );
    expect(queueMock.enqueue).toHaveBeenCalledWith('generation', 'generate', {
      jobId: 'job_1',
      authorization: expect.objectContaining({ context: expect.objectContaining({ actorId: 'user_1', workspaceId: null, resourceId: 'job_1', capability: 'project.write' }), signature: expect.any(String) }),
    }, { jobId: 'outbox-outbox-1-attempt-0' });
  });

  it('ignores client-provided generation cost and charges configured model credits', async () => {
    const { POST } = await import('../../applications/web/src/app/api/jobs/route.js');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1', ownerId: 'user_1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_1', name: 'premium-video', creditCost: 30, enabled: true },
    ]);
    prismaMock.job.findMany.mockResolvedValueOnce([]);
    prismaMock.job.create.mockResolvedValueOnce({
      id: 'job_1',
      projectId: 'project_1',
      status: 'QUEUED',
      type: 'GENERATION',
      modelId: 'premium-video',
      costCredits: 30,
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const response = await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_1',
          prompt: 'make a premium launch video',
          modelId: 'premium-video',
          costCredits: 1,
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.job.costCredits).toBe(30);
    expect(prismaMock.job.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        modelId: 'premium-video',
        costCredits: 30,
      }),
    });
  });

  it('rejects generation jobs for disabled or unknown models', async () => {
    const { POST } = await import('../../applications/web/src/app/api/jobs/route.js');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1', ownerId: 'user_1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([]);

    const response = await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_1',
          prompt: 'make mountains',
          modelId: 'disabled-model',
        }),
      }) as never,
    );

    expect(response.status).toBe(409);
    expect(prismaMock.job.create).not.toHaveBeenCalled();
    expect(queueMock.enqueue).not.toHaveBeenCalled();
  });

  it('rejects generation jobs for projects the user does not own', async () => {
    const { POST } = await import('../../applications/web/src/app/api/jobs/route.js');

    authzMock.authorizeProject.mockRejectedValueOnce(Object.assign(new Error('hidden'), { status: 404 }));

    const response = await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_2',
          prompt: 'make mountains',
          modelId: 'mock',
        }),
      }) as never,
    );

    expect(response.status).toBe(404);
    expect(prismaMock.job.create).not.toHaveBeenCalled();
    expect(queueMock.enqueue).not.toHaveBeenCalled();
  });

  it('returns an existing job for duplicate idempotency keys', async () => {
    const { POST } = await import('../../applications/web/src/app/api/jobs/route.js');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1', ownerId: 'user_1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_1', name: 'mock', creditCost: 8, enabled: true },
    ]);
    // P0-040/041: idempotency is persisted on the Job row and scoped to the project.
    prismaMock.job.findFirst.mockResolvedValueOnce({
      id: 'job_existing',
      projectId: 'project_1',
      status: 'QUEUED',
      type: 'GENERATION',
      modelId: 'mock',
      costCredits: 8,
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const response = await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        headers: { 'idempotency-key': 'idem_1' },
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_1',
          prompt: 'make mountains',
          modelId: 'mock',
          costCredits: 8,
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.idempotent).toBe(true);
    expect(body.job).toEqual(expect.objectContaining({ id: 'job_existing' }));
    expect(prismaMock.job.create).not.toHaveBeenCalled();
    expect(queueMock.enqueue).not.toHaveBeenCalled();
  });

  it('lists jobs from the database', async () => {
    const { GET } = await import('../../applications/web/src/app/api/jobs/route.js');

    prismaMock.job.findMany.mockResolvedValueOnce([
      {
        id: 'job_1',
        projectId: 'project_1',
        type: 'GENERATION',
        status: 'SUCCEEDED',
        modelId: 'mock',
        input: { prompt: 'make mountains' },
        output: { urls: ['s3://asset'] },
        error: null,
        errorCode: null,
        costCredits: 8,
        attempts: 1,
        stage: 'VALIDATING_OUTPUT',
        progress: 80,
        createdAt: new Date('2026-07-12T10:00:00.000Z'),
        updatedAt: new Date('2026-07-12T10:01:00.000Z'),
      },
    ]);

    const response = await GET(new Request('http://localhost/api/jobs?userId=user_1') as never);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.jobs).toEqual([
      expect.objectContaining({
        id: 'job_1',
        status: 'SUCCEEDED',
        prompt: 'make mountains',
        costCredits: 8,
        stage: 'VALIDATING_OUTPUT',
        progress: 80,
      }),
    ]);
  });

  it('returns a safe model catalog without provider internals', async () => {
    const { GET } = await import('../../applications/web/src/app/api/providers/route.js');

    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_1', name: 'mock', capability: 'text_to_image', creditCost: 8, enabled: true, provider: { enabled: true } },
    ]);

    const response = await GET(new Request('http://localhost/api/providers?userId=user_1') as never);
    const body = await response.json();

    // Never exposes base URLs, credentials, or provider topology.
    expect(body).not.toHaveProperty('providers');
    expect(body.models).toEqual([
      expect.objectContaining({
        id: 'model_1',
        name: 'mock',
        capability: 'text_to_image',
        creditCost: 8,
      }),
    ]);
  });

  it('creates admin provider configuration without exposing secrets', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/providers/route.js');

    prismaMock.provider.create.mockResolvedValueOnce({
      id: 'provider_1',
      name: 'Production Image Provider',
      kind: 'IMAGE',
      enabled: false,
      baseUrl: 'https://api.provider.test',
      encryptedApiKey: 'encrypted-secret',
      config: { timeoutMs: 30_000 },
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
      updatedAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const response = await POST(
      new Request('http://localhost/api/admin/providers', {
        method: 'POST',
        body: JSON.stringify({
          actorId: 'admin_1',
          name: 'Production Image Provider',
          kind: 'IMAGE',
          baseUrl: 'https://api.provider.test',
          apiKey: 'provider-secret',
          timeoutMs: 30_000,
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.provider.encryptedApiKey).toBeUndefined();
    expect(body.provider.hasCredential).toBe(true);
    expect(prismaMock.provider.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: 'Production Image Provider',
        kind: 'IMAGE',
        enabled: false,
        encryptedApiKey: expect.any(String),
      }),
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'admin_1',
        action: 'provider.create',
        entityType: 'Provider',
        entityId: 'provider_1',
      }),
    });
  });

  it('creates provider model configuration when gross margin is positive', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/models/route.js');

    prismaMock.providerModel.create.mockResolvedValueOnce({
      id: 'model_1',
      providerId: 'provider_1',
      name: 'image-pro',
      capability: 'text_to_image',
      creditCost: 12,
      enabled: true,
      config: {
        providerCostMinor: 50,
        infraCostMinor: 10,
        creditValueMinor: 10,
        minimumMarginMinor: 1,
        grossMarginMinor: 60,
      },
    });

    const response = await POST(
      new Request('http://localhost/api/admin/models', {
        method: 'POST',
        body: JSON.stringify({
          actorId: 'admin_1',
          providerId: 'provider_1',
          name: 'image-pro',
          capability: 'text_to_image',
          creditCost: 12,
          providerCostMinor: 50,
          infraCostMinor: 10,
          creditValueMinor: 10,
          minimumMarginMinor: 1,
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.model).toEqual(
      expect.objectContaining({
        id: 'model_1',
        providerId: 'provider_1',
        creditCost: 12,
        grossMarginMinor: 60,
      }),
    );
    expect(prismaMock.providerModel.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        providerId: 'provider_1',
        name: 'image-pro',
        capability: 'text_to_image',
        creditCost: 12,
        enabled: true,
      }),
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'admin_1',
        action: 'model.create',
        entityType: 'ProviderModel',
        entityId: 'model_1',
      }),
    });
  });

  it.each([
    ['provider', async () => (await import('../../applications/web/src/app/api/admin/providers/route.js')).POST(new Request('http://localhost/api/admin/providers', { method: 'POST', body: JSON.stringify({ name: 'Rollback Provider', kind: 'IMAGE' }) }))],
    ['model', async () => (await import('../../applications/web/src/app/api/admin/models/route.js')).POST(new Request('http://localhost/api/admin/models', { method: 'POST', body: JSON.stringify({ providerId: 'provider_1', name: 'rollback-model', capability: 'image', creditCost: 10, providerCostMinor: 2, infraCostMinor: 1, creditValueMinor: 1, minimumMarginMinor: 1 }) }))],
  ])('rolls back %s creation when its audit insert fails', async (kind, invoke) => {
    const created = { id: `${kind}_rollback`, name: 'rollback', kind: 'IMAGE', providerId: 'provider_1', capability: 'image', creditCost: 10, enabled: false, baseUrl: null, encryptedApiKey: null, config: {}, createdAt: new Date(), updatedAt: new Date() };
    if (kind === 'provider') prismaMock.provider.create.mockResolvedValueOnce(created);
    else prismaMock.providerModel.create.mockResolvedValueOnce(created);
    prismaMock.auditLog.create.mockRejectedValueOnce(new Error('audit unavailable'));
    const response = await invoke();
    expect(response.status).toBe(500);
    expect(prismaMock.$transaction).toHaveBeenCalled();
  });

  it('blocks provider model activation when gross margin is below floor', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/models/route.js');

    const response = await POST(
      new Request('http://localhost/api/admin/models', {
        method: 'POST',
        body: JSON.stringify({
          actorId: 'admin_1',
          providerId: 'provider_1',
          name: 'below-cost-video',
          capability: 'text_to_video',
          creditCost: 3,
          providerCostMinor: 80,
          infraCostMinor: 10,
          creditValueMinor: 10,
          minimumMarginMinor: 1,
          enabled: true,
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.error).toMatch(/margin/i);
    expect(prismaMock.providerModel.create).not.toHaveBeenCalled();
  });

  it('creates users through the admin API', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/users/route.js');

    prismaMock.user.create.mockResolvedValueOnce({
      id: 'user_1',
      email: 'creator@example.com',
      name: 'Creator',
      role: 'USER',
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
      updatedAt: new Date('2026-07-12T10:00:00.000Z'),
    });
    prismaMock.auditLog.create.mockResolvedValueOnce({ id: 'audit_1' });

    const response = await POST(
      new Request('http://localhost/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          actorId: 'admin_1',
          email: 'creator@example.com',
          name: 'Creator',
          role: 'USER',
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.user).toEqual(expect.objectContaining({ id: 'user_1', email: 'creator@example.com' }));
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'admin_1',
        action: 'user.create',
        entityType: 'User',
        entityId: 'user_1',
      }),
    });
  });

  it('derives the audit actor from authentication when the body omits actorId', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/users/route.js');

    prismaMock.user.create.mockResolvedValueOnce({
      id: 'admin_1',
      email: 'admin@example.com',
      name: 'Admin',
      role: 'ADMIN',
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
      updatedAt: new Date('2026-07-12T10:00:00.000Z'),
    });
    prismaMock.auditLog.create.mockResolvedValueOnce({ id: 'audit_1' });

    const response = await POST(
      new Request('http://localhost/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          email: 'admin@example.com',
          name: 'Admin',
          role: 'ADMIN',
        }),
      }) as never,
    );

    expect(response.status).toBe(201);
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'admin_1',
        action: 'user.create',
        entityType: 'User',
        entityId: 'admin_1',
      }),
    });
  });

  it('returns credit balance', async () => {
    const { GET } = await import('../../applications/web/src/app/api/billing/credits/route.js');

    prismaMock.creditLedger.findMany.mockResolvedValueOnce([{ id: 'l', delta: 42, balanceAfter: 42, reason: 'GRANT', reference: null, createdAt: new Date() }]);

    const response = await GET(new Request('http://localhost/api/billing/credits?userId=user_1&workspaceId=workspace_1'));
    const body = await response.json();

    expect(body.balance).toBe(42);
  });

  it('durably accepts a valid signed payment webhook and rejects replay', async () => {
    const { POST } = await import('../../applications/web/src/app/api/billing/payments/route.js');

    process.env.PAYMENT_GATEWAY = 'stripe';
    process.env.STRIPE_WEBHOOK_SECRET = 'test-stripe-webhook-secret-at-least-32-bytes';
    const raw = JSON.stringify({
      id: 'event_1',
      type: 'payment_intent.succeeded',
      data: { object: { id: 'pay_1', amount_received: 999, currency: 'usd', metadata: { userId: 'user_1', workspaceId: 'workspace_1', credits: '100' } } },
    });
    const now = Math.floor(Date.now() / 1000);
    const signature = createHmac('sha256', process.env.STRIPE_WEBHOOK_SECRET).update(`${now}.${raw}`).digest('hex');
    prismaMock.paymentWebhookEvent.create.mockResolvedValueOnce({ id: 'webhook_1' });

    const request = () =>
      new Request('http://localhost/api/billing/payments', {
        method: 'POST',
        headers: { 'stripe-signature': `t=${now},v1=${signature}` }, body: raw,
      }) as never;

    const first = await POST(request());
    const firstBody = await first.json();

    prismaMock.paymentWebhookEvent.create.mockRejectedValueOnce(Object.assign(new Error('duplicate'), { code: 'P2002' }));

    const duplicate = await POST(request());
    const duplicateBody = await duplicate.json();

    expect(first.status).toBe(202);
    expect(firstBody.accepted).toBe(true);
    expect(duplicate.status).toBe(409);
    expect(duplicateBody.error).toMatch(/already/);
    expect(prismaMock.creditLedger.create).not.toHaveBeenCalled();
  });

  it('issues a checkout invoice until the durable payment event settles it', async () => {
    const { POST } = await import('../../applications/web/src/app/api/billing/checkout/route.js');
    prismaMock.invoice.findFirst.mockResolvedValueOnce(undefined);
    prismaMock.invoice.create.mockResolvedValueOnce({
      id: 'invoice_checkout_1',
      number: 'ISS-2026-0001',
      amountMinor: 29900,
      status: 'ISSUED',
    });
    prismaMock.paymentWebhookEvent.create.mockResolvedValueOnce({ id: 'webhook_checkout_1' });

    const response = await POST(new Request('http://localhost/api/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ userId: 'user_1', amountMinor: 29900, credits: 29, currency: 'USD' }),
    }) as never);

    expect(response.status).toBe(200);
    expect(prismaMock.invoice.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ status: 'ISSUED', paidAt: null }),
    });
    expect(prismaMock.paymentWebhookEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        payload: expect.objectContaining({
          data: expect.objectContaining({ invoiceId: 'invoice_checkout_1' }),
        }),
      }),
    });
  });

  it('creates immutable invoice records with sequential numbers', async () => {
    const { POST } = await import('../../applications/web/src/app/api/billing/invoices/route.js');

    prismaMock.invoice.findMany.mockResolvedValueOnce([{ number: 'ISS-2026-0007' }]);
    prismaMock.invoice.create.mockResolvedValueOnce({
      id: 'invoice_8',
      userId: 'user_1',
      number: 'ISS-2026-0008',
      amountMinor: 1299,
      currency: 'USD',
      pdfStorageKey: null,
      metadata: { lines: [{ label: 'Creator plan', amountMinor: 1299 }] },
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const response = await POST(
      new Request('http://localhost/api/billing/invoices', {
        method: 'POST',
        body: JSON.stringify({
          userId: 'user_1',
          workspaceId: 'workspace_1',
          amountMinor: 1299,
          currency: 'USD',
          lines: [{ label: 'Creator plan', amountMinor: 1299 }],
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(authzMock.requireWorkspaceCapability).toHaveBeenCalledWith('user_1', 'workspace_1', 'billing.manage');
    expect(body.invoice).toEqual(expect.objectContaining({ number: 'ISS-2026-0008', amountMinor: 1299 }));
    expect(prismaMock.invoice.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 'user_1',
        number: 'ISS-2026-0008',
        amountMinor: 1299,
        currency: 'USD',
      }),
    });
  });

  it('checks database health', async () => {
    const { GET } = await import('../../applications/web/src/app/api/health/route.js');

    prismaMock.$queryRaw.mockResolvedValueOnce([{ ok: 1 }]);

    const response = await GET();
    const body = await response.json();

    expect(body.ok).toBe(true);
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  it('creates projects for real users', async () => {
    const { POST } = await import('../../applications/web/src/app/api/projects/route.js');

    prismaMock.project.create.mockResolvedValueOnce({
      id: 'project_1',
      ownerId: 'user_1',
      name: 'Launch Campaign',
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
      updatedAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const response = await POST(
      new Request('http://localhost/api/projects', {
        method: 'POST',
        body: JSON.stringify({ userId: 'user_1', name: 'Launch Campaign' }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(prismaMock.project.create).toHaveBeenCalledWith({
      data: { ownerId: 'user_1', name: 'Launch Campaign' },
    });
    expect(body.project).toEqual(expect.objectContaining({ id: 'project_1', ownerId: 'user_1' }));
  });

  it('initiates owned asset records after signed-upload validation', async () => {
    const { POST } = await import('../../applications/web/src/app/api/assets/route.js');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1', ownerId: 'user_1' });
    prismaMock.asset.create.mockResolvedValueOnce({
      id: 'asset_1',
      projectId: 'project_1',
      kind: 'IMAGE',
      storageKey: 'projects/project_1/assets/asset_1/product.png',
      mimeType: 'image/png',
      bytes: 1024,
      width: null,
      height: null,
      durationMs: null,
      checksum: 'abc123',
      metadata: {},
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const response = await POST(
      new Request('http://localhost/api/assets', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_1',
          kind: 'IMAGE',
          fileName: 'product.png',
          mimeType: 'image/png',
          bytes: 1024,
          checksum: 'abc123',
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.asset).toEqual(expect.objectContaining({ id: 'asset_1', projectId: 'project_1' }));
    expect(prismaMock.asset.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        projectId: 'project_1',
        kind: 'IMAGE',
        mimeType: 'image/png',
        bytes: 1024,
        checksum: 'abc123',
      }),
    });
  });

  it('rejects asset creation for projects the user does not own', async () => {
    const { POST } = await import('../../applications/web/src/app/api/assets/route.js');

    authzMock.authorizeProject.mockRejectedValueOnce(Object.assign(new Error('hidden'), { status: 404 }));

    const response = await POST(
      new Request('http://localhost/api/assets', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_2',
          kind: 'IMAGE',
          fileName: 'product.png',
          mimeType: 'image/png',
          bytes: 1024,
        }),
      }) as never,
    );

    expect(response.status).toBe(404);
    expect(prismaMock.asset.create).not.toHaveBeenCalled();
  });

  it('lists assets only when the user owns the project', async () => {
    const { GET } = await import('../../applications/web/src/app/api/assets/route.js');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1', ownerId: 'user_1' });
    prismaMock.asset.findMany.mockResolvedValueOnce([
      {
        id: 'asset_1',
        projectId: 'project_1',
        kind: 'IMAGE',
        storageKey: 'projects/project_1/assets/asset_1/product.png',
        mimeType: 'image/png',
        bytes: 1024,
        checksum: 'abc123',
        createdAt: new Date('2026-07-12T10:00:00.000Z'),
      },
    ]);

    const response = await GET(
      new Request('http://localhost/api/assets?projectId=project_1&userId=user_1') as never,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.assets).toEqual([expect.objectContaining({ id: 'asset_1', projectId: 'project_1' })]);
  });

  it('rejects oversized asset uploads before storage permissions', async () => {
    const { POST } = await import('../../applications/web/src/app/api/assets/route.js');

    const response = await POST(
      new Request('http://localhost/api/assets', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'project_1',
          userId: 'user_1',
          kind: 'VIDEO',
          fileName: 'huge.mov',
          mimeType: 'video/quicktime',
          bytes: 6_000_000_000,
        }),
      }) as never,
    );

    expect(response.status).toBe(413);
    expect(prismaMock.asset.create).not.toHaveBeenCalled();
  });

  it('writes admin audit events for credit adjustments', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/credit-adjustments/route.js');

    prismaMock.creditLedger.findMany.mockResolvedValueOnce([]);
    prismaMock.creditLedger.create.mockResolvedValueOnce({
      id: 'ledger_adjustment',
      userId: 'user_1',
      delta: 100,
      balanceAfter: 100,
      reason: 'GRANT',
      reference: 'admin:admin_1',
      metadata: { note: 'Starter credits' },
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });
    prismaMock.auditLog.create.mockResolvedValueOnce({ id: 'audit_1' });

    const response = await POST(
      new Request('http://localhost/api/admin/credit-adjustments', {
        method: 'POST',
        body: JSON.stringify({
          actorId: 'admin_1',
          userId: 'user_1',
          delta: 100,
          reason: 'GRANT',
          note: 'Starter credits',
        }),
      }) as never,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.adjustment).toEqual(expect.objectContaining({ delta: 100, balanceAfter: 100 }));
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'admin_1',
        action: 'credit.adjust',
        entityType: 'User',
        entityId: 'user_1',
      }),
    });
  });

  it('updates a subscription plan, status, and cancellation setting with an admin audit event', async () => {
    const { PUT } = await import('../../applications/web/src/app/api/admin/subscriptions/[subscriptionId]/route.js');
    prismaMock.subscription.findUnique.mockResolvedValueOnce({
      id: 'sub_1',
      userId: 'user_1',
      planCode: 'creator',
      status: 'ACTIVE',
      interval: 'monthly',
      currency: 'INR',
      amountMinor: 199900,
      currentPeriodStart: new Date('2026-07-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-08-01T00:00:00.000Z'),
      cancelAtPeriodEnd: false,
      creditsPerPeriod: 1000,
      creditsGrantedAt: null,
      trialEndsAt: null,
      gateway: 'stripe',
      gatewaySubscriptionId: 'stripe_sub_1',
      createdAt: new Date('2026-07-01T00:00:00.000Z'),
      updatedAt: new Date('2026-07-01T00:00:00.000Z'),
      user: { email: 'creator@example.test', name: 'Creator' },
      plan: { code: 'creator', name: 'Creator' },
    });
    prismaMock.subscriptionPlan.findUnique.mockResolvedValueOnce({
      code: 'pro', name: 'Pro', active: true, monthlyCredits: 3000,
    });
    prismaMock.subscription.update.mockResolvedValueOnce({
      id: 'sub_1',
      userId: 'user_1',
      planCode: 'pro',
      status: 'PAST_DUE',
      interval: 'monthly',
      currency: 'INR',
      amountMinor: 499900,
      currentPeriodStart: new Date('2026-07-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-08-01T00:00:00.000Z'),
      cancelAtPeriodEnd: true,
      creditsPerPeriod: 3000,
      creditsGrantedAt: null,
      trialEndsAt: null,
      gateway: 'stripe',
      gatewaySubscriptionId: 'stripe_sub_1',
      createdAt: new Date('2026-07-01T00:00:00.000Z'),
      updatedAt: new Date('2026-07-20T00:00:00.000Z'),
      user: { email: 'creator@example.test', name: 'Creator' },
      plan: { code: 'pro', name: 'Pro' },
    });
    prismaMock.auditLog.create.mockResolvedValueOnce({ id: 'audit_sub_1' });

    const response = await PUT(
      new Request('http://localhost/api/admin/subscriptions/sub_1', {
        method: 'PUT',
        body: JSON.stringify({ planCode: 'pro', status: 'PAST_DUE', cancelAtPeriodEnd: true, reason: 'Payment recovery review' }),
      }),
      { params: Promise.resolve({ subscriptionId: 'sub_1' }) },
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.subscription).toEqual(expect.objectContaining({ id: 'sub_1', planCode: 'pro', status: 'PAST_DUE', cancelAtPeriodEnd: true }));
    expect(prismaMock.subscription.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'sub_1' },
      data: expect.objectContaining({ planCode: 'pro', status: 'PAST_DUE', cancelAtPeriodEnd: true, creditsPerPeriod: 3000 }),
    }));
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'admin_1', action: 'subscription.update', entityType: 'Subscription', entityId: 'sub_1',
        metadata: expect.objectContaining({ reason: 'Payment recovery review' }),
      }),
    });
  });

  it('rejects a subscription update that does not include an audit reason', async () => {
    const { PUT } = await import('../../applications/web/src/app/api/admin/subscriptions/[subscriptionId]/route.js');
    const response = await PUT(
      new Request('http://localhost/api/admin/subscriptions/sub_1', {
        method: 'PUT', body: JSON.stringify({ status: 'CANCELED' }),
      }),
      { params: Promise.resolve({ subscriptionId: 'sub_1' }) },
    );
    expect(response.status).toBe(400);
    expect(prismaMock.subscription.update).not.toHaveBeenCalled();
  });

  it('fails closed on unauthenticated and non-admin administrative reads', async () => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    const { GET } = await import('../../applications/web/src/app/api/admin/users/route.js');
    try {
      installApiAuthTestResolver(undefined);
      const unauthenticated = await GET(new Request('http://localhost/api/admin/users'));
      expect(unauthenticated.status).toBe(401);

      installApiAuthTestResolver(() => ({ id: 'user_1', role: 'USER', fromSession: false }));
      const unauthorized = await GET(new Request('http://localhost/api/admin/users'));
      expect(unauthorized.status).toBe(403);
      expect(prismaMock.user.findMany).not.toHaveBeenCalled();
    } finally {
      installApiAuthTestResolver(testIdentityResolver);
    }
  });

  it('creates a subscription plan and writes an audit log', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/plans/route.js');
    prismaMock.subscriptionPlan.findUnique.mockResolvedValueOnce(null);
    prismaMock.subscriptionPlan.create.mockResolvedValueOnce({
      id: 'plan_1',
      code: 'STARTER',
      name: 'Starter',
      monthlyCredits: 500,
      priceMinor: 19900,
      currency: 'INR',
      active: true,
      annualCredits: 5000,
      annualPriceMinor: 199000,
      includedStorageBytes: 0,
      maxProjects: 0,
      maxExports: 0,
      teamSeats: 1,
      trialDays: 7,
      position: 0,
    });
    prismaMock.auditLog.create.mockResolvedValueOnce({ id: 'audit_plan_1' });

    const response = await POST(
      new Request('http://localhost/api/admin/plans', {
        method: 'POST',
        body: JSON.stringify({
          code: 'starter',
          name: 'Starter',
          currency: 'INR',
          monthlyCredits: 500,
          priceMinor: 19900,
          annualCredits: 5000,
          annualPriceMinor: 199000,
          trialDays: 7,
          reason: 'Launching public pricing',
        }),
      }) as never,
    );
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body.plan.code).toBe('STARTER');
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: 'plan.create',
        entityType: 'SubscriptionPlan',
        entityId: 'plan_1',
        metadata: expect.objectContaining({ reason: 'Launching public pricing' }),
      }),
    });
  });

  it('rejects plan creation with a duplicate code', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/plans/route.js');
    prismaMock.subscriptionPlan.findUnique.mockResolvedValueOnce({
      id: 'plan_existing', code: 'STARTER', name: 'Starter',
    });
    const response = await POST(
      new Request('http://localhost/api/admin/plans', {
        method: 'POST',
        body: JSON.stringify({
          code: 'STARTER', name: 'Starter Duplicate', reason: 'duplicate trial',
        }),
      }) as never,
    );
    expect(response.status).toBe(409);
    expect(prismaMock.subscriptionPlan.create).not.toHaveBeenCalled();
  });

  it('requires a reason for plan creation', async () => {
    const { POST } = await import('../../applications/web/src/app/api/admin/plans/route.js');
    const response = await POST(
      new Request('http://localhost/api/admin/plans', {
        method: 'POST',
        body: JSON.stringify({ code: 'STARTER', name: 'Starter' }),
      }) as never,
    );
    expect(response.status).toBe(400);
    expect(prismaMock.subscriptionPlan.create).not.toHaveBeenCalled();
  });
});
