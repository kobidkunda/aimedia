import { z } from 'zod';

export const IdempotencyKey = z.string().trim().min(8).max(160);

export const ApiErrorCode = z.enum([
  'bad_request',
  'unauthorized',
  'forbidden',
  'not_found',
  'conflict',
  'rate_limited',
  'provider_unavailable',
  'internal_error',
]);

export const ApiError = z.object({
  code: ApiErrorCode,
  message: z.string(),
  correlationId: z.string().optional(),
});

export const GenerationJobPayload = z.object({
  jobId: z.string().min(1),
  idempotencyKey: IdempotencyKey.optional(),
});

export type ApiError = z.infer<typeof ApiError>;
export type ApiErrorCode = z.infer<typeof ApiErrorCode>;
export type GenerationJobPayload = z.infer<typeof GenerationJobPayload>;
