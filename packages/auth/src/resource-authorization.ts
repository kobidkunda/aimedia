import type { Asset, Job, Project } from '@prisma/client';

import prisma from '@iss/db';

import type { WorkspaceCapability } from './permissions.js';
import {
  WorkspaceAuthorizationError,
  workspaceAuthorizer,
} from './workspace-authorization.js';

type ProjectCapability = Extract<WorkspaceCapability, `project.${string}`>;
type AssetCapability = Extract<WorkspaceCapability, `asset.${string}`>;

export class ResourceNotFoundError extends Error {
  readonly status = 404;
  readonly code = 'RESOURCE_NOT_FOUND';

  constructor() {
    super('Resource not found');
    this.name = 'ResourceNotFoundError';
  }
}

const notFound = () => new ResourceNotFoundError();

async function requireProjectAccess(
  userId: string,
  project: Project,
  capability: WorkspaceCapability,
): Promise<void> {
  if (project.workspaceId === null) {
    if (project.ownerId !== userId) throw notFound();
    return;
  }

  try {
    await workspaceAuthorizer.requireCapability(userId, project.workspaceId, capability);
  } catch (error) {
    if (error instanceof WorkspaceAuthorizationError) {
      throw notFound();
    }
    throw error;
  }
}

export async function authorizeProject(
  userId: string,
  projectId: string,
  capability: ProjectCapability,
): Promise<Project> {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw notFound();
  await requireProjectAccess(userId, project, capability);
  return project;
}

export async function authorizeAsset(
  userId: string,
  assetId: string,
  capability: AssetCapability,
): Promise<Asset & { project: Project }> {
  const asset = await prisma.asset
    .findUnique({ where: { id: assetId }, include: { project: true } });
  if (!asset) throw notFound();
  await requireProjectAccess(userId, asset.project, capability);
  return asset;
}

export async function authorizeJob(
  userId: string,
  jobId: string,
  capability: 'project.read' | 'project.write',
): Promise<Job & { project: Project }> {
  const job = await prisma.job
    .findUnique({ where: { id: jobId }, include: { project: true } });
  if (!job) throw notFound();
  await requireProjectAccess(userId, job.project, capability);
  return job;
}
