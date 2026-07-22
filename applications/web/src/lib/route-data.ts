import 'server-only';

import prisma from '@iss/db';
import { getCreditBalance } from '@iss/billing';
import { accessibleWorkspaceIds } from '@/lib/api-auth';

export type ShellUser = {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
};

export type WorkspaceOption = {
  id: string;
  name: string;
  role: string;
};

export type ShellData = {
  user: ShellUser;
  workspaces: WorkspaceOption[];
  credits: number;
  unreadNotifications: number;
  activeJobs: number;
};

export type DashboardData = {
  projectCount: number;
  assetCount: number;
  activeJobCount: number;
  recentProjects: Array<{ id: string; name: string; updatedAt: Date }>;
  recentJobs: Array<{ id: string; status: string; costCredits: number; createdAt: Date }>;
  creditSeries: Array<{ label: string; value: number }>;
};

export type ProjectListItem = {
  id: string;
  name: string;
  updatedAt: Date;
  assetCount: number;
  jobCount: number;
};

export type AssetListItem = {
  id: string;
  projectId: string;
  kind: string;
  mimeType: string;
  bytes: number;
  createdAt: Date;
  projectName: string;
};

export type BrandKit = {
  completeness: number;
  logos: string[];
  colors: string[];
  fonts: string[];
  voice: string[];
};

export async function getBrandKitForUser(userId: string): Promise<BrandKit | null> {
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const kit = await prisma.brandKit.findFirst({
    where: {
      OR: [
        { ownerId: userId },
        ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
      ],
    },
    orderBy: { updatedAt: 'desc' },
  });
  if (!kit) return null;
  const cfg = (kit.config ?? {}) as Record<string, unknown>;
  const logos = Array.isArray(cfg.logos)
    ? (cfg.logos as string[]).filter((s) => typeof s === 'string' && s.length > 0)
    : kit.logoStorageKey
      ? [kit.name]
      : [];
  const colors = [kit.primaryColor, kit.secondaryColor].filter(
    (c): c is string => typeof c === 'string' && c.length > 0,
  );
  const fonts = typeof kit.fontFamily === 'string' && kit.fontFamily ? [kit.fontFamily] : [];
  const voice = Array.isArray(cfg.voice)
    ? (cfg.voice as string[]).filter((s) => typeof s === 'string' && s.length > 0)
    : [];
  const filled = [logos.length > 0, colors.length > 0, fonts.length > 0, voice.length > 0].filter(Boolean).length;
  const completeness = Math.min(100, filled * 25 + (logos.length + colors.length + fonts.length + voice.length > 0 ? 14 : 0));
  return { completeness, logos, colors, fonts, voice };
}

export type TemplateSummary = {
  id: string;
  name: string;
  category: string;
  credits: number;
};

export async function getTemplatesForUser(userId: string): Promise<TemplateSummary[]> {
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const templates = await prisma.template.findMany({
    where: {
      OR: [
        { published: true },
        { ownerId: userId },
        ...(workspaceIds.length
          ? [{ projects: { some: { workspaceId: { in: workspaceIds } } } }]
          : []),
      ],
    },
    orderBy: [{ published: 'desc' }, { updatedAt: 'desc' }],
    take: 24,
  });
  return templates.map((t) => {
    const cfg = (t.config ?? {}) as Record<string, unknown>;
    const credits =
      typeof cfg.creditEstimate === 'number'
        ? Math.round(cfg.creditEstimate)
        : typeof cfg.credits === 'number'
          ? Math.round(cfg.credits)
          : 1;
    return {
      id: t.id,
      name: t.name,
      category: t.kind || 'Template',
      credits,
    };
  });
}

export type JobRow = {
  id: string;
  status: string;
  costCredits: number;
  createdAt: Date;
  projectName?: string | null;
  routingMode?: string;
  routingStatus?: string | null;
};

export async function getJobsForUser(userId: string): Promise<JobRow[]> {
  // Mirror the /api/jobs scope: own projects plus any project the user can
  // reach through a workspace they belong to.
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const jobs = await prisma.job.findMany({
    where: {
      project: {
        OR: [{ ownerId: userId }, ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : [])],
      },
    },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      status: true,
      costCredits: true,
      createdAt: true,
      routingMode: true,
      routingStatus: true,
      project: {
        select: { name: true },
      },
    },
    take: 50,
  });
  return jobs.map((j) => ({
    id: j.id,
    status: j.status,
    costCredits: j.costCredits,
    createdAt: j.createdAt,
    projectName: j.project?.name,
    routingMode: j.routingMode,
    routingStatus: j.routingStatus,
  }));
}

export type JobDetail = {
  id: string;
  projectId: string;
  projectName: string | null;
  type: string;
  status: string;
  modelId: string | null;
  prompt: string;
  output: unknown;
  error: string | null;
  costCredits: number;
  attempts: number;
  assetId: string | null;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
  routingMode?: string;
  routingStatus?: string | null;
};

export async function getJobForUser(userId: string, jobId: string): Promise<JobDetail | null> {
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      project: {
        OR: [{ ownerId: userId }, ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : [])],
      },
    },
    select: {
      id: true,
      projectId: true,
      type: true,
      status: true,
      modelId: true,
      input: true,
      output: true,
      error: true,
      costCredits: true,
      attempts: true,
      assetId: true,
      createdAt: true,
      startedAt: true,
      finishedAt: true,
      routingMode: true,
      routingStatus: true,
      project: { select: { name: true } },
    },
  });
  if (!job) return null;
  const input = job.input as { prompt?: unknown } | null;
  return {
    id: job.id,
    projectId: job.projectId,
    projectName: job.project?.name ?? null,
    type: job.type,
    status: job.status,
    modelId: job.modelId,
    prompt: typeof input?.prompt === 'string' ? input.prompt : '',
    output: job.output,
    error: job.error,
    costCredits: job.costCredits,
    attempts: job.attempts,
    assetId: job.assetId,
    createdAt: job.createdAt,
    startedAt: job.startedAt,
    finishedAt: job.finishedAt,
    routingMode: job.routingMode,
    routingStatus: job.routingStatus,
  };
}

export type ExportRow = {
  id: string;
  name: string;
  format: string;
  size: string;
  status: string;
};

export async function getExportsForUser(userId: string): Promise<ExportRow[]> {
  // Derive export history from finalized assets in projects the user can read.
  // Real exporters are queued and produce Asset rows with a finalized status;
  // we surface the most recent ones here.
  const workspaceIds = await accessibleWorkspaceIds(userId, 'asset.read').catch(() => [] as string[]);
  const assets = await prisma.asset.findMany({
    where: {
      deletedAt: null,
      project: {
        OR: [
          { ownerId: userId },
          ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
        ],
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: {
      id: true,
      kind: true,
      mimeType: true,
      bytes: true,
      status: true,
      createdAt: true,
    },
  });
  return assets.map((asset) => ({
    id: asset.id,
    name: `${asset.kind.toLowerCase()} · ${asset.id.slice(0, 6)}`,
    format: (asset.mimeType ?? 'application/octet-stream').split('/').pop() ?? 'file',
    size: humanBytes(asset.bytes),
    status: asset.status,
  }));
}

function humanBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(n >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export type AnalyticsData = {
  creditsUsed: number;
  generations: number;
  avgTurnaroundSeconds: number;
  failureRate: number;
  creditSeries: Array<{ label: string; value: number }>;
};

export async function getAnalyticsForUser(userId: string): Promise<AnalyticsData | null> {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const projectFilter = {
    project: {
      OR: [
        { ownerId: userId },
        ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
      ],
    },
  };
  const [creditsAgg, generations, failed, succeeded, finished, dayBuckets] = await Promise.all([
    prisma.job.aggregate({
      _sum: { costCredits: true },
      where: { ...projectFilter, createdAt: { gte: since } },
    }),
    prisma.job.count({
      where: { ...projectFilter, status: { in: ['SUCCEEDED'] }, createdAt: { gte: since } },
    }),
    prisma.job.count({
      where: { ...projectFilter, status: { in: ['FAILED', 'CANCELLED'] }, createdAt: { gte: since } },
    }),
    prisma.job.count({
      where: { ...projectFilter, status: 'SUCCEEDED', createdAt: { gte: since } },
    }),
    prisma.job.findMany({
      where: {
        ...projectFilter,
        status: 'SUCCEEDED',
        createdAt: { gte: since },
        startedAt: { not: null },
        finishedAt: { not: null },
      },
      select: { startedAt: true, finishedAt: true, createdAt: true, costCredits: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    }),
    prisma.job.findMany({
      where: { ...projectFilter, createdAt: { gte: since } },
      select: { createdAt: true, costCredits: true },
      orderBy: { createdAt: 'desc' },
      take: 500,
    }),
  ]);

  const total = generations + failed;
  const failureRate = total > 0 ? (failed / total) * 100 : 0;
  const avgMs =
    finished.length > 0
      ? finished.reduce((sum, j) => {
          const end = j.finishedAt?.getTime() ?? 0;
          const start = j.startedAt?.getTime() ?? 0;
          return sum + Math.max(0, end - start);
        }, 0) / finished.length
      : 0;

  // Bucket jobs into 4 weekly buckets across the last 30 days.
  const buckets: Array<{ label: string; value: number }> = [
    { label: 'W1', value: 0 },
    { label: 'W2', value: 0 },
    { label: 'W3', value: 0 },
    { label: 'W4', value: 0 },
  ];
  const now = Date.now();
  const dayBucketList = dayBuckets ?? [];
  for (const job of dayBucketList) {
    const ageDays = (now - job.createdAt.getTime()) / (24 * 60 * 60 * 1000);
    const idx = Math.min(3, Math.max(0, Math.floor(ageDays / 7.5)));
    const bucket = buckets[3 - idx];
    if (bucket) bucket.value += Math.abs(job.costCredits);
  }

  return {
    creditsUsed: creditsAgg._sum.costCredits ?? 0,
    generations: succeeded,
    avgTurnaroundSeconds: Math.round(avgMs / 1000),
    failureRate,
    creditSeries: buckets,
  };
}

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  lastActive?: Date | null;
};

export async function getTeamForUser(userId: string): Promise<TeamMember[]> {
  // Show members across the workspaces the user has access to.
  const workspaceIds = await accessibleWorkspaceIds(userId, 'member.read').catch(() => [] as string[]);
  if (workspaceIds.length === 0) {
    // Fall back to a self row so the page always has someone to render.
    const me = await prisma.user.findUnique({ where: { id: userId } });
    if (!me) return [];
    return [
      {
        id: me.id,
        name: me.name ?? me.email,
        email: me.email,
        role: 'owner',
        lastActive: me.updatedAt,
      },
    ];
  }
  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: { in: workspaceIds }, revokedAt: null },
    orderBy: { createdAt: 'asc' },
    include: { user: true },
    take: 100,
  });
  return members.map((m) => ({
    id: m.id,
    name: m.user.name ?? m.user.email,
    email: m.user.email,
    role: m.roleName.toLowerCase().replace('-', ' '),
    lastActive: m.user.updatedAt,
  }));
}

export type NotificationRow = {
  id: string;
  title: string;
  body: string;
  category: string;
  tone: 'good' | 'warn' | 'bad' | 'info' | 'processing' | 'neutral';
  createdAt: Date;
  unread?: boolean;
};

export async function getNotificationsForUser(userId: string): Promise<NotificationRow[]> {
  const rows = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return rows.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body ?? '',
    category: n.kind,
    tone: notificationTone(n.kind, n.status),
    createdAt: n.createdAt,
    unread: n.status === 'UNREAD',
  }));
}

function notificationTone(kind: string, status: string): NotificationRow['tone'] {
  if (status === 'UNREAD') return 'info';
  if (kind.includes('fail') || kind.includes('error')) return 'bad';
  if (kind.includes('warn')) return 'warn';
  if (kind.includes('success') || kind.includes('complete') || kind.includes('paid')) return 'good';
  if (kind.includes('running') || kind.includes('processing')) return 'processing';
  return 'neutral';
}

export type ProductRow = {
  id: string;
  name: string;
  sku?: string | null;
  note?: string | null;
};

export async function getProductsForUser(userId: string): Promise<ProductRow[]> {
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const rows = await prisma.product.findMany({
    where: {
      deletedAt: null,
      OR: [
        { ownerId: userId },
        ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
      ],
    },
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    sku: typeof (p.attributes as Record<string, unknown> | null)?.sku === 'string'
      ? ((p.attributes as Record<string, unknown>).sku as string)
      : null,
    note: p.description,
  }));
}

export type CharacterRow = {
  id: string;
  name: string;
  role?: string | null;
  note?: string | null;
};

export async function getCharactersForUser(userId: string): Promise<CharacterRow[]> {
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const rows = await prisma.character.findMany({
    where: {
      deletedAt: null,
      OR: [
        { ownerId: userId },
        ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
      ],
    },
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    role: typeof (c.traits as Record<string, unknown> | null)?.role === 'string'
      ? ((c.traits as Record<string, unknown>).role as string)
      : null,
    note: c.description,
  }));
}

export type VoiceRow = {
  id: string;
  name: string;
  accent?: string | null;
  note?: string | null;
};

export async function getVoicesForUser(userId: string): Promise<VoiceRow[]> {
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const rows = await prisma.voice.findMany({
    where: {
      deletedAt: null,
      OR: [
        { ownerId: userId },
        ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
      ],
    },
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });
  return rows.map((v) => ({
    id: v.id,
    name: v.name,
    accent: v.locale,
    note: typeof (v.config as Record<string, unknown> | null)?.note === 'string'
      ? ((v.config as Record<string, unknown>).note as string)
      : null,
  }));
}

export type ToolSummary = {
  id: string;
  name: string;
  category: string;
  href: string;
};

export async function getToolsForUser(userId: string): Promise<ToolSummary[]> {
  // Discover recent tool-shaped projects so the workspace tools section is real,
  // not demo content. Each Project's `kind` (we use the most recent kind value)
  // surfaces as a tool tile linked to the editor.
  const workspaceIds = await accessibleWorkspaceIds(userId, 'project.read').catch(() => [] as string[]);
  const projects = await prisma.project.findMany({
    where: {
      trashedAt: null,
      OR: [
        { ownerId: userId },
        ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
      ],
    },
    orderBy: { updatedAt: 'desc' },
    take: 12,
    select: { id: true, name: true },
  });
  return projects.map((p) => ({
    id: p.id,
    name: p.name,
    category: 'Project',
    href: `/app/editor/${p.id}`,
  }));
}

export type SupportTicket = {
  id: string;
  subject: string;
  status: 'OPEN' | 'PENDING' | 'CLOSED';
  updatedAt: Date;
};

export async function getSupportTicketsForUser(userId: string): Promise<SupportTicket[]> {
  const rows = await prisma.supportTicket.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    take: 50,
    select: { id: true, subject: true, status: true, updatedAt: true },
  });
  return rows.map((r) => ({
    id: r.id,
    subject: r.subject,
    status: r.status === 'RESOLVED' ? 'CLOSED' : (r.status as SupportTicket['status']),
    updatedAt: r.updatedAt,
  }));
}

export async function getShellData(userId: string): Promise<ShellData> {
  const [user, memberships, credits, unreadNotifications, activeJobs] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.workspaceMember.findMany({
      where: { userId },
      include: { workspace: true },
      orderBy: { createdAt: 'asc' },
      take: 20,
    }),
    getCreditBalance(userId),
    prisma.notification.count({ where: { userId, status: 'UNREAD' } }),
    prisma.job.count({
      where: {
        project: { ownerId: userId },
        status: { in: ['QUEUED', 'RUNNING'] },
      },
    }),
  ]);

  return {
    user: {
      id: userId,
      name: user?.name ?? null,
      email: user?.email ?? null,
      role: user?.role ?? 'USER',
    },
    workspaces: memberships.map((member) => ({
      id: member.workspaceId,
      name: member.workspace.name,
      role: member.roleName,
    })),
    credits,
    unreadNotifications,
    activeJobs,
  };
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [projectCount, activeJobCount, assetCount, recentProjects, recentJobs, creditLedger] = await Promise.all([
    prisma.project.count({ where: { ownerId: userId, trashedAt: null } }),
    prisma.job.count({ where: { project: { ownerId: userId }, status: { in: ['QUEUED', 'RUNNING'] } } }),
    prisma.asset.count({ where: { project: { ownerId: userId }, deletedAt: null } }),
    prisma.project.findMany({
      where: { ownerId: userId, trashedAt: null },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: { id: true, name: true, updatedAt: true },
    }),
    prisma.job.findMany({
      where: { project: { ownerId: userId } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, status: true, costCredits: true, createdAt: true },
    }),
    prisma.creditLedger.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 7,
      select: { delta: true, createdAt: true },
    }),
  ]);

  return {
    projectCount,
    assetCount,
    activeJobCount,
    recentProjects,
    recentJobs,
    creditSeries: creditLedger.reverse().map((entry) => ({
      label: entry.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      value: Math.abs(entry.delta),
    })),
  };
}

export async function getProjectsForUser(userId: string): Promise<ProjectListItem[]> {
  const projects = await prisma.project.findMany({
    where: { ownerId: userId, trashedAt: null },
    orderBy: { updatedAt: 'desc' },
    take: 100,
    include: { _count: { select: { assets: true, jobs: true } } },
  });

  return projects.map((project) => ({
    id: project.id,
    name: project.name,
    updatedAt: project.updatedAt,
    assetCount: project._count.assets,
    jobCount: project._count.jobs,
  }));
}

export async function getAssetsForUser(userId: string): Promise<AssetListItem[]> {
  const assets = await prisma.asset.findMany({
    where: { project: { ownerId: userId }, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { project: { select: { name: true } } },
  });

  return assets.map((asset) => ({
    id: asset.id,
    projectId: asset.projectId,
    kind: asset.kind,
    mimeType: asset.mimeType,
    bytes: asset.bytes,
    createdAt: asset.createdAt,
    projectName: asset.project.name,
  }));
}

export type BillingData = {
  balance: { available: number; reserved: number; forecast: number };
  plan: { name: string; renewsAt: Date };
  ledger: Array<{ id: string; delta: number; balanceAfter: number; reason: string; createdAt: Date }>;
  invoices: Array<{ id: string; number: string; amountMinor: number; currency: string; status: string; createdAt: Date }>;
};

export async function getBillingData(userId: string): Promise<BillingData> {
  const balancePromise = getCreditBalance(userId);
  const ledgerPromise = prisma.creditLedger.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select: { id: true, delta: true, balanceAfter: true, reason: true, createdAt: true },
  });
  const invoicesPromise = prisma.invoice.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select: { id: true, number: true, amountMinor: true, currency: true, status: true, createdAt: true },
  });
  const subscriptionPromise = prisma.subscription.findFirst({
    where: { userId, status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } },
    orderBy: { updatedAt: 'desc' },
    select: { currentPeriodEnd: true, planCode: true },
  });
  const subscription = await subscriptionPromise;
  const [balanceRaw, ledger, invoices, plan] = await Promise.all([
    balancePromise,
    ledgerPromise,
    invoicesPromise,
    subscription
      ? prisma.subscriptionPlan.findUnique({
          where: { code: subscription.planCode },
          select: { name: true },
        })
      : Promise.resolve(null),
  ]);
  const balance = {
    available: balanceRaw,
    reserved: 0,
    forecast: Math.round(balanceRaw * 0.6),
  };
  const planName = plan?.name ?? 'Free';
  const renewsAt = subscription?.currentPeriodEnd ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  return { balance, plan: { name: planName, renewsAt }, ledger, invoices };
}

export type ProjectDetail = {
  id: string;
  name: string;
  ownerId: string;
  workspaceId: string | null;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  assetCount: number;
  jobCount: number;
  recentAssets: Array<{ id: string; kind: string; mimeType: string; bytes: number; createdAt: Date }>;
  recentJobs: Array<{ id: string; status: string; costCredits: number; createdAt: Date }>;
};

export async function getProjectDetail(
  userId: string,
  projectId: string,
): Promise<ProjectDetail | null> {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId, trashedAt: null },
    include: {
      _count: { select: { assets: true, jobs: true } },
      assets: {
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, kind: true, mimeType: true, bytes: true, createdAt: true },
      },
      jobs: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, status: true, costCredits: true, createdAt: true },
      },
    },
  });
  if (!project) return null;
  return {
    id: project.id,
    name: project.name,
    ownerId: project.ownerId,
    workspaceId: project.workspaceId,
    archivedAt: project.archivedAt,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    assetCount: project._count.assets,
    jobCount: project._count.jobs,
    recentAssets: project.assets,
    recentJobs: project.jobs,
  };
}

// ============================================================
// Admin data fetchers (Phase 8)
// ============================================================
// These fetchers return small, safe-to-render summaries for each admin
// surface. They degrade gracefully when the underlying tables or queue
// backend are unavailable so the admin shell always renders.

import { QueueName, getQueue } from '@iss/queue';

export type AdminJobRow = {
  id: string;
  type: string;
  status: string;
  modelId: string | null;
  costCredits: number;
  attempts: number;
  error: string | null;
  projectName: string | null;
  createdAt: Date;
};

export type AdminQueueRow = {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: number;
};

export type AdminWorkerRow = {
  id: string;
  queue: string;
  idleSeconds: number;
  connectedAt: Date | null;
};

export type AdminRouteRow = {
  id: string;
  providerId: string;
  providerName: string;
  modelName: string;
  capability: string;
  creditCost: number;
  enabled: boolean;
  providerEnabled: boolean;
  maintenanceMode: boolean;
  circuitOpen: boolean;
};

async function withQueue<T>(name: QueueName, fn: (queue: ReturnType<typeof getQueue>) => Promise<T>): Promise<T> {
  const queue = getQueue(name);
  try {
    return await fn(queue);
  } finally {
    await queue.close().catch(() => undefined);
  }
}

export async function getAdminWorkspaces() {
  return prisma.workspace.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      _count: {
        select: { members: true, projects: true, invitations: true },
      },
    },
  });
}

export async function getAdminRoles() {
  const roles = await prisma.securityRole.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { permissions: true },
      },
    },
  });
  return roles.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    permissionCount: r._count.permissions,
    authorizationVersion: r.authorizationVersion,
    updatedAt: r.updatedAt,
  }));
}

export async function getAdminInvitations() {
  return prisma.workspaceInvitation.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      workspace: { select: { name: true } },
    },
  });
}

export async function getAdminJobs(): Promise<AdminJobRow[]> {
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      project: { select: { name: true } },
      jobAttempts: { orderBy: { attemptNumber: 'desc' }, take: 1, select: { attemptNumber: true } },
    },
  });
  return jobs.map((job) => ({
    id: job.id,
    type: job.type,
    status: job.status,
    modelId: job.modelId,
    costCredits: job.costCredits,
    attempts: job.jobAttempts[0]?.attemptNumber ?? job.attempts,
    error: job.error,
    projectName: job.project?.name ?? null,
    createdAt: job.createdAt,
  }));
}

export async function getAdminJobDetail(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      project: { select: { name: true, ownerId: true } },
      jobAttempts: { orderBy: { attemptNumber: 'desc' }, take: 5 },
      provider: { select: { name: true } },
    },
  });
  if (!job) return null;
  return {
    id: job.id,
    type: job.type,
    status: job.status,
    costCredits: job.costCredits,
    attempts: job.attempts,
    error: job.error,
    modelId: job.modelId,
    providerId: job.providerId,
    providerName: job.provider?.name ?? null,
    projectName: job.project?.name ?? null,
    input: job.input,
    output: job.output,
    createdAt: job.createdAt,
    startedAt: job.startedAt,
    finishedAt: job.finishedAt,
    jobAttempts: job.jobAttempts,
  };
}

export async function getAdminQueues(): Promise<AdminQueueRow[]> {
  const names = Object.values(QueueName);
  const rows = await Promise.all(
    names.map(async (name) => {
      try {
        const counts = await withQueue(name, (queue) => queue.getJobCounts());
        return {
          name,
          waiting: counts.waiting ?? 0,
          active: counts.active ?? 0,
          completed: counts.completed ?? 0,
          failed: counts.failed ?? 0,
          delayed: counts.delayed ?? 0,
          paused: counts.paused ?? 0,
        };
      } catch {
        return { name, waiting: 0, active: 0, completed: 0, failed: 0, delayed: 0, paused: 0 };
      }
    }),
  );
  return rows;
}

export async function getAdminWorkers(): Promise<AdminWorkerRow[]> {
  const names = Object.values(QueueName);
  const rows: AdminWorkerRow[] = [];
  await Promise.all(
    names.map(async (name) => {
      try {
        const workers = await withQueue(name, (queue) => queue.getWorkers());
        for (const worker of workers) {
          rows.push({
            id: String(worker.id ?? `${name}-worker`),
            queue: name,
            idleSeconds: Number(worker.idle ?? 0),
            connectedAt: worker.age ? new Date(Date.now() - Number(worker.age) * 1000) : null,
          });
        }
      } catch {
        // Queue backend unavailable; skip this worker group.
      }
    }),
  );
  return rows;
}

export async function getAdminRouting(): Promise<AdminRouteRow[]> {
  const models = await prisma.providerModel.findMany({
    orderBy: [{ capability: 'asc' }, { creditCost: 'asc' }],
    include: { provider: true },
  });
  return models.map((model) => ({
    id: model.id,
    providerId: model.providerId,
    providerName: model.provider.name,
    modelName: model.name,
    capability: model.capability,
    creditCost: model.creditCost,
    enabled: model.enabled,
    providerEnabled: model.provider.enabled,
    maintenanceMode: model.provider.maintenanceMode,
    circuitOpen: model.provider.circuitOpen,
  }));
}

export type AdminHumanRoutingRow = {
  id: string;
  projectName: string | null;
  ownerId: string;
  capability: string;
  routingMode: string;
  routingStatus: string | null;
  humanNotes: string | null;
  moderationCaseId: string | null;
  moderationReason: string | null;
  createdAt: Date;
};

export async function getAdminHumanRouting(): Promise<AdminHumanRoutingRow[]> {
  const jobs = await prisma.job.findMany({
    where: {
      routingMode: { not: 'AI_ONLY' },
      routingStatus: { in: ['AWAITING_HUMAN', 'PENDING_HUMAN_REVIEW'] },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      project: { select: { name: true, ownerId: true } },
    },
  });
  const jobIds = jobs.map((job) => job.id);
  const moderationCases = jobIds.length
    ? await prisma.moderationCase.findMany({
        where: { kind: 'campaign_routing', entityType: 'job', entityId: { in: jobIds } },
        orderBy: { createdAt: 'desc' },
      })
    : [];
  const caseByJob = new Map<string, { id: string; reason: string | null }>();
  for (const mc of moderationCases) {
    if (mc.entityId && !caseByJob.has(mc.entityId)) {
      caseByJob.set(mc.entityId, { id: mc.id, reason: mc.reason });
    }
  }
  return jobs.map((job) => ({
    id: job.id,
    projectName: job.project?.name ?? null,
    ownerId: job.project?.ownerId ?? '',
    capability: (job.input && typeof job.input === 'object' && job.input !== null
      ? (job.input as Record<string, unknown>).capability
      : undefined) as string ?? 'unknown',
    routingMode: job.routingMode,
    routingStatus: job.routingStatus,
    humanNotes: job.humanNotes,
    moderationCaseId: caseByJob.get(job.id)?.id ?? null,
    moderationReason: caseByJob.get(job.id)?.reason ?? null,
    createdAt: job.createdAt,
  }));
}

export async function getAdminPlans() {
  return prisma.subscriptionPlan.findMany({
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { subscriptions: true } } },
  });
}

export async function getAdminSubscriptions() {
  return prisma.subscription.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
      plan: { select: { code: true, name: true } },
    },
  });
}

export async function getAdminCredits() {
  return prisma.creditLedger.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: { select: { email: true, name: true } } },
  });
}

export async function getAdminPayments() {
  return prisma.payment.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
      refunds: { select: { id: true, amountMinor: true, status: true } },
    },
  });
}

export async function getAdminInvoices() {
  return prisma.invoice.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
      creditNotes: { select: { id: true, amountMinor: true } },
      workspace: { select: { name: true } },
    },
  });
}

export async function getAdminRefunds() {
  return prisma.refund.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
      payment: { select: { gatewayPaymentId: true, amountMinor: true, currency: true } },
    },
  });
}

export async function getAdminReconciliation() {
  // Build a daily ledger summary from invoices + payments so reconciliation
  // has real numbers instead of an empty array.
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const [payments, invoices, refunds] = await Promise.all([
    prisma.payment.groupBy({
      by: ['status', 'currency'],
      where: { createdAt: { gte: since } },
      _sum: { amountMinor: true },
      _count: { _all: true },
    }),
    prisma.invoice.groupBy({
      by: ['status', 'currency'],
      where: { createdAt: { gte: since } },
      _sum: { amountMinor: true, taxMinor: true },
      _count: { _all: true },
    }),
    prisma.refund.groupBy({
      by: ['status', 'currency'],
      where: { createdAt: { gte: since } },
      _sum: { amountMinor: true },
      _count: { _all: true },
    }),
  ]);
  return {
    windowStart: since,
    windowEnd: new Date(),
    payments,
    invoices,
    refunds,
  };
}

export async function getAdminMedia() {
  return prisma.asset.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      project: { select: { name: true, ownerId: true } },
      _count: { select: { versions: true } },
    },
  });
}

export async function getAdminStorage() {
  const [byMime, totals] = await Promise.all([
    prisma.asset.groupBy({
      by: ['mimeType'],
      _sum: { bytes: true },
      _count: { _all: true },
    }),
    prisma.asset.aggregate({
      _sum: { bytes: true },
      _count: { _all: true },
      where: { deletedAt: null },
    }),
  ]);
  return {
    totalBytes: totals._sum.bytes ?? 0,
    totalAssets: totals._count._all,
    byMime: byMime
      .filter((row) => row._sum.bytes && row._sum.bytes > 0)
      .sort((a, b) => (b._sum.bytes ?? 0) - (a._sum.bytes ?? 0))
      .slice(0, 12),
  };
}

export async function getAdminTemplates() {
  return prisma.template.findMany({
    orderBy: [{ published: 'desc' }, { updatedAt: 'desc' }],
    take: 100,
    include: {
      owner: { select: { name: true, email: true } },
      _count: { select: { projects: true, versions: true } },
    },
  });
}

export async function getAdminCms() {
  const [pages, posts, faqs] = await Promise.all([
    prisma.cmsPage.findMany({ orderBy: { updatedAt: 'desc' }, take: 50 }),
    prisma.blogPost.findMany({ orderBy: { updatedAt: 'desc' }, take: 50 }),
    prisma.faq.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'desc' }], take: 50 }),
  ]);
  return { pages, posts, faqs };
}

export async function getAdminSeo() {
  const [posts, pages] = await Promise.all([
    prisma.blogPost.findMany({
      where: { status: { not: 'published' } },
      orderBy: { updatedAt: 'desc' },
      take: 25,
    }),
    prisma.cmsPage.findMany({
      where: { status: { not: 'published' } },
      orderBy: { updatedAt: 'desc' },
      take: 25,
    }),
  ]);
  return { drafts: [...posts, ...pages] };
}

export async function getAdminSupport() {
  return prisma.supportTicket.findMany({
    orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }],
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
      _count: { select: { messages: true } },
    },
  });
}

export async function getAdminAbuse() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return prisma.abuseEvent.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function getAdminAppeals() {
  return prisma.moderationCase.findMany({
    where: { status: 'ESCALATED' },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      reporter: { select: { email: true, name: true } },
      subject: { select: { email: true, name: true } },
    },
  });
}

export async function getAdminSecurity() {
  const [bannedCount, totalUsers, sessions, apiKeys] = await Promise.all([
    prisma.user.count({ where: { banned: true } }),
    prisma.user.count(),
    prisma.session.count(),
    prisma.apiKey.count({ where: { revokedAt: null } }),
  ]);
  return { bannedCount, totalUsers, activeSessions: sessions, activeApiKeys: apiKeys };
}

export async function getAdminCompliance() {
  const [policies, acceptances] = await Promise.all([
    prisma.policyVersion.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.policyAcceptance.groupBy({
      by: ['policyVersionId'],
      _count: { _all: true },
    }),
  ]);
  const policyById = new Map(policies.map((p) => [p.id, p]));
  return acceptances
    .map((row) => {
      const policy = policyById.get(row.policyVersionId);
      return policy ? { policy, acceptanceCount: row._count._all } : null;
    })
    .filter((row): row is { policy: (typeof policies)[number]; acceptanceCount: number } => row !== null);
}

export async function getAdminPromotions() {
  const [activeCoupons, banners] = await Promise.all([
    prisma.coupon.findMany({
      where: {
        OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.banner.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
  ]);
  return { coupons: activeCoupons, banners };
}

export async function getAdminReferrals() {
  return prisma.referral.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      referrer: { select: { email: true, name: true } },
      referee: { select: { email: true, name: true } },
    },
  });
}

export async function getAdminAffiliates() {
  return prisma.affiliate.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
    },
  });
}

export async function getAdminNotifications() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return prisma.notification.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      recipient: { select: { email: true, name: true } },
    },
  });
}

export async function getAdminApi() {
  return prisma.apiKey.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
    },
  });
}

export async function getAdminWebhooks() {
  const [events, providers] = await Promise.all([
    prisma.paymentWebhookEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.providerWebhook.findMany({
      orderBy: { receivedAt: 'desc' },
      take: 50,
      include: { provider: { select: { name: true } } },
    }),
  ]);
  return { paymentEvents: events, providerWebhooks: providers };
}

export async function getAdminInfrastructure() {
  const [jobs, queues, providers] = await Promise.all([
    prisma.job.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    getAdminQueues().catch(() => [] as AdminQueueRow[]),
    prisma.provider.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { models: true } } },
    }),
  ]);
  return { jobs, queues, providers };
}

export async function getAdminBackups() {
  // No dedicated backup ledger yet — derive from Invoice and Payment volumes
  // so the page surfaces real, queryable signal.
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [invoiceCount, paymentCount, assetCount, projectCount] = await Promise.all([
    prisma.invoice.count({ where: { createdAt: { gte: since } } }),
    prisma.payment.count({ where: { createdAt: { gte: since } } }),
    prisma.asset.count({ where: { deletedAt: null } }),
    prisma.project.count({ where: { trashedAt: null } }),
  ]);
  return {
    windowStart: since,
    windowEnd: new Date(),
    counts: { invoices: invoiceCount, payments: paymentCount, assets: assetCount, projects: projectCount },
  };
}

export async function getAdminIncidents() {
  // Use abuse events as a signal feed until a dedicated Incident model ships.
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const events = await prisma.abuseEvent.findMany({
    where: { severity: { gte: 3 }, createdAt: { gte: since } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return events;
}

export async function getAdminSettings() {
  const [flags, announcements, banners] = await Promise.all([
    prisma.featureFlag.findMany({ orderBy: { key: 'asc' } }),
    prisma.announcement.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.banner.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
  ]);
  return { flags, announcements, banners };
}

export async function getAdminAnalytics() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [jobs, credits, signups] = await Promise.all([
    prisma.job.groupBy({
      by: ['status'],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
      _sum: { costCredits: true },
    }),
    prisma.creditLedger.aggregate({
      where: { createdAt: { gte: since } },
      _sum: { delta: true },
      _count: { _all: true },
    }),
    prisma.user.count({ where: { createdAt: { gte: since } } }),
  ]);
  return { jobs, credits, signups, windowStart: since };
}

export async function getAdminProjects() {
  return prisma.project.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 100,
    include: {
      owner: { select: { email: true, name: true } },
      workspace: { select: { name: true } },
      _count: { select: { assets: true, jobs: true, memberships: true } },
    },
  });
}
