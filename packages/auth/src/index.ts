import { z } from 'zod';

export const ActorRole = z.enum([
  'owner',
  'admin',
  'editor',
  'reviewer',
  'viewer',
  'billing-manager',
  'support-admin',
  'billing-admin',
  'moderation-admin',
  'operations-admin',
  'read-only-auditor',
  'super-admin',
]);

export type ActorRole = z.infer<typeof ActorRole>;

export type Actor = {
  id: string;
  roles: ActorRole[];
  workspaceId?: string;
};

export function hasRole(actor: Actor, role: ActorRole): boolean {
  return actor.roles.includes(role) || actor.roles.includes('super-admin');
}

export function requireRole(actor: Actor | null | undefined, role: ActorRole): Actor {
  if (!actor || !hasRole(actor, role)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }

  return actor;
}
