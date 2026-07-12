import { createHmac, timingSafeEqual } from 'node:crypto';

export type QueueAuthorizationContext = Readonly<{
  actorId: string;
  workspaceId: string | null;
  resourceId: string;
  capability: 'project.write';
  issuedAt: number;
  nonce: string;
  version: 1;
}>;

export type SignedQueueAuthorizationContext = Readonly<{
  context: QueueAuthorizationContext;
  signature: string;
}>;

function validateSecret(secret: string): void {
  if (Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('Authorization context secret must contain at least 32 bytes');
  }
}

function canonical(context: QueueAuthorizationContext): string {
  return JSON.stringify({
    actorId: context.actorId,
    capability: context.capability,
    issuedAt: context.issuedAt,
    nonce: context.nonce,
    resourceId: context.resourceId,
    version: context.version,
    workspaceId: context.workspaceId,
  });
}

function assertContext(value: QueueAuthorizationContext): void {
  if (value.version !== 1 || value.capability !== 'project.write' ||
      !value.actorId || !value.resourceId || !value.nonce ||
      !Number.isSafeInteger(value.issuedAt) ||
      (value.workspaceId !== null && !value.workspaceId)) {
    throw new Error('Invalid authorization context');
  }
}

export function signQueueAuthorizationContext(
  context: QueueAuthorizationContext,
  secret: string,
): SignedQueueAuthorizationContext {
  validateSecret(secret);
  assertContext(context);
  return {
    context,
    signature: createHmac('sha256', secret).update(canonical(context)).digest('hex'),
  };
}

export function verifyQueueAuthorizationContext(
  signed: SignedQueueAuthorizationContext,
  options: { secret: string; jobId: string; capability: 'project.write'; now?: number; maxAgeMs?: number },
): QueueAuthorizationContext {
  validateSecret(options.secret);
  assertContext(signed.context);
  const expected = createHmac('sha256', options.secret).update(canonical(signed.context)).digest();
  const supplied = /^[a-f\d]{64}$/i.test(signed.signature) ? Buffer.from(signed.signature, 'hex') : Buffer.alloc(0);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    throw new Error('Invalid authorization context signature');
  }
  const now = options.now ?? Date.now();
  const maxAgeMs = options.maxAgeMs ?? 5 * 60_000;
  if (signed.context.resourceId !== options.jobId || signed.context.capability !== options.capability ||
      signed.context.issuedAt > now + 30_000 || now - signed.context.issuedAt > maxAgeMs) {
    throw new Error('Invalid authorization context binding or age');
  }
  return signed.context;
}
