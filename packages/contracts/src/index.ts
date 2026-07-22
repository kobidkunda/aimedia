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

export const JobRoutingMode = z.enum([
  'AI_ONLY',
  'HUMAN_ONLY',
  'AI_FALLBACK_TO_HUMAN',
  'AI_WITH_HUMAN_REVIEW',
]);
export type JobRoutingMode = z.infer<typeof JobRoutingMode>;

export const ProductAdStep = z.enum([
  'Product',
  'Campaign',
  'Concepts',
  'Storyboard',
  'Generate',
  'Edit',
  'Export',
]);

export const ProductAdConcept = z.object({
  id: z.string().min(1),
  title: z.string(),
  hook: z.string(),
  coreIdea: z.string(),
  visualDirection: z.string(),
  cost: z.number().nonnegative(),
  musicMood: z.string(),
});

export const ProductAdScene = z.object({
  id: z.string().min(1),
  title: z.string(),
  prompt: z.string(),
  duration: z.string(),
  model: z.string().min(1),
  cost: z.number().nonnegative(),
  capability: z.string().min(1),
  locked: z.boolean().default(false),
  approved: z.boolean().default(false),
  jobId: z.string().min(1).nullable().default(null),
  outputAssetId: z.string().min(1).nullable().default(null),
});

export const ProductAdDraftPayload = z.object({
  step: ProductAdStep,
  product: z.object({
    name: z.string(),
    brand: z.string(),
    category: z.string(),
    price: z.number().nonnegative(),
    offer: z.string(),
    features: z.string(),
    websiteUrl: z.string(),
    imageAssetId: z.string().min(1).nullable().default(null),
    imageUrl: z.string(),
    approvedClaims: z.string(),
    prohibitedClaims: z.string(),
  }),
  campaign: z.object({
    objective: z.string(),
    audience: z.string(),
    ageGroup: z.string(),
    geography: z.string(),
    language: z.string(),
    platform: z.string(),
    duration: z.string(),
    tone: z.string(),
    offer: z.string(),
    cta: z.string(),
    website: z.string(),
    phone: z.string(),
    legalDisclaimer: z.string(),
    brandKitId: z.string().min(1).nullable().default(null),
    outputTargets: z.array(z.string()),
    routingMode: JobRoutingMode.optional().default('AI_ONLY'),
  }),
  concepts: z.array(ProductAdConcept),
  selectedConcept: z.number().int().min(0).nullable(),
  storyboard: z.object({
    scenes: z.array(ProductAdScene),
  }),
  generation: z.object({
    jobs: z.array(z.object({
      id: z.string().min(1),
      sceneId: z.string().min(1),
      status: z.string(),
      error: z.string().nullable(),
      outputUrls: z.array(z.string()),
      outputAssetId: z.string().min(1).nullable().default(null),
    })),
  }),
  exportSettings: z.object({
    codec: z.string(),
    resolution: z.string(),
    frameRate: z.string(),
    bitrate: z.string(),
    audio: z.boolean(),
    captions: z.boolean(),
  }),
});

export type ProductAdStep = z.infer<typeof ProductAdStep>;
export type ProductAdConcept = z.infer<typeof ProductAdConcept>;
export type ProductAdScene = z.infer<typeof ProductAdScene>;
export type ProductAdDraftPayload = z.infer<typeof ProductAdDraftPayload>;

export function createEmptyProductAdDraft(): ProductAdDraftPayload {
  return {
    step: 'Product',
    product: {
      name: '',
      brand: '',
      category: '',
      price: 0,
      offer: '',
      features: '',
      websiteUrl: '',
      imageAssetId: null,
      imageUrl: '',
      approvedClaims: '',
      prohibitedClaims: '',
    },
    campaign: {
      objective: 'launch',
      audience: '',
      ageGroup: '',
      geography: '',
      language: 'English',
      platform: 'instagram-reel',
      duration: '15s',
      tone: 'premium',
      offer: '',
      cta: '',
      website: '',
      phone: '',
      legalDisclaimer: '',
      brandKitId: null,
      outputTargets: ['reel'],
      routingMode: 'AI_ONLY',
    },
    concepts: [],
    selectedConcept: null,
    storyboard: { scenes: [] },
    generation: { jobs: [] },
    exportSettings: {
      codec: 'H.264',
      resolution: '720p',
      frameRate: '30',
      bitrate: 'standard',
      audio: true,
      captions: false,
    },
  };
}

export function parseProductAdDraftPayload(value: unknown): ProductAdDraftPayload {
  return ProductAdDraftPayload.parse(value);
}

export * from './watermark.js';
export * from './watermark-normalization.js';
export * from './watermark-browser-protocol.js';
