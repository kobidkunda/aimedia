# Kalpivo UI/UX production implementation plan

## Purpose

Promote the approved Kalpivo visual language into the live website, customer workspace and admin surfaces without changing domain behavior.

## Exact locations

- Screen registry: `applications/web/src/data/kalpivo-v2-preview-data.ts`
- Shared renderers: `applications/web/src/components/kalpivo-v2/`
- Preview routes: `/design-preview/frontend/*`, `/design-preview/user/*`, `/design-preview/admin/*`
- Runtime media: `applications/web/public/kalpivo-v2/`
- Brand assets: `applications/web/public/brand/`
- Design system: `DESIGN.md`, `applications/web/src/app/kalpivo-foundation.css`, `packages/ui/src/styles/tokens.css`

## Route map

### Public

`home → /`, `features → /features`, `product-ads → /product-ads`, `models → /models`, `templates → /templates`, `tools → /tools`, `pricing → /pricing`, `ecommerce → /solutions/ecommerce`, `customers → /customers`, `enterprise → /enterprise`.

### Customer

`home → /app`, `create → /app/create`, `projects → /app/projects`, `assets → /app/assets`, `image-studio → /app/create/image`, `video-studio → /app/create/video`, `product-ad → /app/create/product-ad`, `templates → /app/templates`, `analytics → /app/analytics`, `billing → /app/billing`.

### Admin

`overview → /admin`, `users → /admin/users`, `workspaces → /admin/workspaces`, `providers → /admin/providers`, `models → /admin/models`, `routing → /admin/routing`, `jobs-queues → /admin/jobs`, `revenue → /admin/plans`, `trust → /admin/moderation`, `infrastructure → /admin/infrastructure`.

## Runtime assets

Use public URL paths, for example:

```tsx
<img
  src="/kalpivo-v2/media/radiant-glow-serum-landscape.webp"
  alt="Radiant Glow serum in a premium product scene"
/>
```

Important assets:

- `/kalpivo-v2/backgrounds/spectrum-mesh-dark.svg`
- `/kalpivo-v2/backgrounds/spectrum-wave-dark.svg`
- `/kalpivo-v2/illustrations/spark-orb.svg`
- `/kalpivo-v2/media/creative-workspace-marketing-landscape.webp`
- `/kalpivo-v2/media/campaign-builder-marketing-landscape.webp`
- `/kalpivo-v2/media/model-cubes-landscape.webp`
- `/kalpivo-v2/media/creative-toolbox-landscape.webp`
- `/kalpivo-v2/media/pricing-k-cube-landscape.webp`
- `/kalpivo-v2/media/ecommerce-workspace-landscape.webp`
- `/kalpivo-v2/media/enterprise-architecture-landscape.webp`
- `/kalpivo-v2/media/radiant-glow-serum-landscape.webp`

## Promotion order

1. Verify `/design-preview` at 1440, 1280, 1024, 768, 390 and 320 pixels.
2. Promote public routes one at a time.
3. Promote customer routes while preserving authenticated loaders and mutations.
4. Promote admin routes while preserving authorization, environment labels, confirmations and audit events.
5. Keep a visual feature flag until each route family passes tests.

Recommended flag: `NEXT_PUBLIC_BRAND_THEME=kalpivo-v2`.

## Data binding rules

- Do not publish fictional metrics, customers, provider costs, plan prices or certifications.
- Presentation components must not query Prisma directly or bypass authorization.
- Jobs remain in BullMQ workers; generated media remains in object storage.
- Credits use existing estimate, reserve, settle and refund services.
- Admin routing simulations must be non-mutating.

## Validation

```bash
corepack pnpm --filter @iss/web verify:kalpivo
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

Test loading, empty, processing, success, failure, unauthorized and reduced-motion states.

## Rollback

Disable the visual flag or run the rollback created by `extract_update`. Do not roll back payment, credit or provider records as part of a visual rollback.
