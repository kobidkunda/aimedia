# Kalpivo UI/UX implementation map

This directory is the operational guide for the Kalpivo website, customer workspace, creation studios and admin redesign.

## Verified repository state

The application contains:

- Kalpivo branding and application metadata;
- optimized runtime assets under `applications/web/public/kalpivo-v2/`;
- 30 data-driven screen templates in `applications/web/src/data/kalpivo-v2-preview-data.ts`;
- shared frontend, workspace and admin renderers under `applications/web/src/components/kalpivo-v2/`;
- isolated comparison routes under `/design-preview/*`.

## Important separation

- Runtime banners, product scenes, backgrounds and illustrations belong under `applications/web/public/kalpivo-v2/`.
- Full generated UI screenshots are visual references and must not be used as page backgrounds.
- Preserve authentication, Prisma, billing, credits, queues, providers, storage and worker contracts.
- Replace mock prices, testimonials, logos, compliance statements and metrics with verified live data before production use.

Read `IMPLEMENTATION.md` for the route map, exact paths, data-binding boundaries, validation and rollback.
