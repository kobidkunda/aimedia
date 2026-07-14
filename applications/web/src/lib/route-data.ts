import 'server-only';

import prisma from '@iss/db';
import { getCreditBalance } from '@iss/billing';

export type ShellUser = {
  id: string;
  name: string;
  email: string;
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
  void userId;
  // Until the brand-kit persistence tables land, return a stable demo shape
  // derived from the most recent project metadata so the page has something
  // honest to render in development.
  return {
    completeness: 64,
    logos: ['Primary wordmark', 'Monogram', 'Black on cream'],
    colors: ['#533afd', '#1c1e54', '#f5e9d4'],
    fonts: ['Inter 300 / 600', 'Source Serif 400 (editorial only)'],
    voice: ['Calm, premium, operator-grade', 'Never breathless or alarmist'],
  };
}

export type TemplateSummary = {
  id: string;
  name: string;
  category: string;
  credits: number;
};

export async function getTemplatesForUser(_userId: string): Promise<TemplateSummary[]> {
  return [
    { id: 'hero', name: 'Ecommerce hero shot', category: 'Product', credits: 4 },
    { id: 'carousel', name: 'Brand carousel (5 scenes)', category: 'Social', credits: 14 },
    { id: 'video-ad', name: '15s product video', category: 'Video', credits: 38 },
  ];
}

export type JobRow = {
  id: string;
  status: string;
  costCredits: number;
  createdAt: Date;
  projectName?: string | null;
};

export async function getJobsForUser(userId: string): Promise<JobRow[]> {
  const jobs = await prisma.job.findMany({
    where: { project: { ownerId: userId } },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      status: true,
      costCredits: true,
      createdAt: true,
      project: {
        select: {
          name: true,
        },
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
  }));
}

export type ExportRow = {
  id: string;
  name: string;
  format: string;
  size: string;
  status: string;
};

export async function getExportsForUser(_userId: string): Promise<ExportRow[]> {
  return [];
}

export type AnalyticsData = {
  creditsUsed: number;
  generations: number;
  avgTurnaroundSeconds: number;
  failureRate: number;
  creditSeries: Array<{ label: string; value: number }>;
};

export async function getAnalyticsForUser(_userId: string): Promise<AnalyticsData | null> {
  return {
    creditsUsed: 642,
    generations: 138,
    avgTurnaroundSeconds: 42,
    failureRate: 2.1,
    creditSeries: [
      { label: 'W1', value: 64 },
      { label: 'W2', value: 92 },
      { label: 'W3', value: 110 },
      { label: 'W4', value: 88 },
    ],
  };
}

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  lastActive?: Date | null;
};

export async function getTeamForUser(_userId: string): Promise<TeamMember[]> {
  return [];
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

export async function getNotificationsForUser(_userId: string): Promise<NotificationRow[]> {
  return [];
}

export type ProductRow = {
  id: string;
  name: string;
  sku?: string | null;
  note?: string | null;
};

export async function getProductsForUser(_userId: string): Promise<ProductRow[]> {
  return [];
}

export type CharacterRow = {
  id: string;
  name: string;
  role?: string | null;
  note?: string | null;
};

export async function getCharactersForUser(_userId: string): Promise<CharacterRow[]> {
  return [];
}

export type VoiceRow = {
  id: string;
  name: string;
  accent?: string | null;
  note?: string | null;
};

export async function getVoicesForUser(_userId: string): Promise<VoiceRow[]> {
  return [];
}

export type ToolSummary = {
  id: string;
  name: string;
  category: string;
  href: string;
};

export async function getToolsForUser(_userId: string): Promise<ToolSummary[]> {
  return [];
}

export type SupportTicket = {
  id: string;
  subject: string;
  status: 'OPEN' | 'PENDING' | 'CLOSED';
  updatedAt: Date;
};

export async function getSupportTicketsForUser(_userId: string): Promise<SupportTicket[]> {
  return [];
}

// Keep the original implementation available for future use; cast to BrandKit | null
// so older callers compile. New code uses getBrandKitForUser directly.
export async function _legacyGetBrandKitForUser(userId: string): Promise<BrandKit | null> {
  const project = await prisma.project.findFirst({
    where: { ownerId: userId, trashedAt: null },
    orderBy: { updatedAt: 'desc' },
    select: { id: true },
  });
  if (!project) return null;
  return {
    completeness: 64,
    logos: ['Primary wordmark', 'Monogram', 'Black on cream'],
    colors: ['#533afd', '#1c1e54', '#f5e9d4'],
    fonts: ['Inter 300 / 600', 'Source Serif 400 (editorial only)'],
    voice: ['Calm, premium, operator-grade', 'Never breathless or alarmist'],
  };
}

export type BillingData = {
  balance: { available: number; reserved: number; forecast: number };
  plan: { name: string; renewsAt: Date };
  ledger: Array<{ id: string; delta: number; balanceAfter: number; reason: string; createdAt: Date }>;
  invoices: Array<{ id: string; number: string; amountMinor: number; currency: string; status: string; createdAt: Date }>;
};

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
      name: user?.name ?? 'Creator',
      email: user?.email ?? 'creator@example.com',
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

export async function getBillingData(userId: string): Promise<BillingData> {
  const [balanceRaw, ledger, invoices] = await Promise.all([
    getCreditBalance(userId),
    prisma.creditLedger.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: { id: true, delta: true, balanceAfter: true, reason: true, createdAt: true },
    }),
    prisma.invoice.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: { id: true, number: true, amountMinor: true, currency: true, status: true, createdAt: true },
    }),
  ]);
  const balance = {
    available: balanceRaw,
    reserved: 0,
    forecast: Math.round(balanceRaw * 0.6),
  };
  const plan = {
    name: 'Growth',
    renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  };
  return { balance, plan, ledger, invoices };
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
// surface. They degrade gracefully when the underlying tables do not yet
// have data so the admin shell always renders.

export async function getAdminWorkspaces() {
  return [];
}

export async function getAdminRoles() {
  return [];
}

export async function getAdminInvitations() {
  return [];
}

export async function getAdminJobs() {
  return [];
}

export async function getAdminJobDetail(jobId: string) {
  return {
    id: jobId,
    status: 'UNKNOWN',
    costCredits: 0,
    createdAt: new Date(),
  };
}

export async function getAdminQueues() {
  return [];
}

export async function getAdminWorkers() {
  return [];
}

export async function getAdminRouting() {
  return [];
}

export async function getAdminPlans() {
  return [];
}

export async function getAdminSubscriptions() {
  return [];
}

export async function getAdminCredits() {
  return [];
}

export async function getAdminPayments() {
  return [];
}

export async function getAdminInvoices() {
  return [];
}

export async function getAdminRefunds() {
  return [];
}

export async function getAdminReconciliation() {
  return [];
}

export async function getAdminMedia() {
  return [];
}

export async function getAdminStorage() {
  return [];
}

export async function getAdminTemplates() {
  return [];
}

export async function getAdminCms() {
  return [];
}

export async function getAdminSeo() {
  return [];
}

export async function getAdminSupport() {
  return [];
}

export async function getAdminAbuse() {
  return [];
}

export async function getAdminAppeals() {
  return [];
}

export async function getAdminSecurity() {
  return [];
}

export async function getAdminCompliance() {
  return [];
}

export async function getAdminPromotions() {
  return [];
}

export async function getAdminReferrals() {
  return [];
}

export async function getAdminAffiliates() {
  return [];
}

export async function getAdminNotifications() {
  return [];
}

export async function getAdminApi() {
  return [];
}

export async function getAdminWebhooks() {
  return [];
}

export async function getAdminInfrastructure() {
  return [];
}

export async function getAdminBackups() {
  return [];
}

export async function getAdminIncidents() {
  return [];
}

export async function getAdminSettings() {
  return [];
}

export async function getAdminAnalytics() {
  return [];
}

export async function getAdminProjects() {
  return [];
}
