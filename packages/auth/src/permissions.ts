export const workspaceCapabilities = [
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
] as const;

export type WorkspaceCapability = (typeof workspaceCapabilities)[number];

export const workspaceCapabilitySet = new Set<string>(workspaceCapabilities);
