# Kalpivo UI/UX implementation map

This directory is the operational guide for the Kalpivo website, customer workspace, creation studios and admin redesign.

## Verified repository state

The live GitHub `main` branch already contains:

- the Kalpivo brand foundation and application metadata;
- 115 optimized interface assets under `applications/web/public/kalpivo-v2/`;
- 30 data-driven template definitions in `applications/web/src/data/kalpivo-v2-preview-data.ts`;
- shared frontend, workspace and admin template renderers under `applications/web/src/components/kalpivo-v2/`;
- the isolated comparison routes under `/design-preview/*`.

This change improves template navigation, makes the preview index use the actual optimized application assets, expands static verification to follow every asset referenced by the registry, and documents the exact promotion path into production routes.

## Important separation

- `applications/web/public/kalpivo-v2/` contains the optimized banners, products, backgrounds and illustrations used by coded UI.
- The full generated screenshots are visual design targets, not production assets; do not ship them as page backgrounds.
- Preserve existing authentication, Prisma, billing, credits, queues, providers, storage and worker contracts.
- Mock prices, testimonials, logos, compliance statements and metrics are not production facts.

## Read in this order

1. `README.md` for the verified repository state and safety boundaries.
2. `IMPLEMENTATION.md` for route maps, exact asset paths, data binding, release gates and rollback.
