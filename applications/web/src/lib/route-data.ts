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

export type BillingData = {
  balance: number;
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
  const [balance, ledger, invoices] = await Promise.all([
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

  return { balance, ledger, invoices };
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
