# 1. Codebase Verification

## Repository inspected

The source archive expands to a pnpm/Turborepo monorepo with:

- Next.js 15 and React 19 in `applications/web`.
- Shared UI primitives in `packages/ui`.
- Prisma-backed server data and operational packages under `packages/*`.
- Generation, media and system workers under `applications/worker-*`.
- 96 page routes under `applications/web/src/app`.
- 50 TSX component files under `applications/web/src/components`.
- A 1,899-line global application stylesheet at `applications/web/src/app/styles.css`.

The new code does not assume Tailwind. The uploaded repository does not configure Tailwind, while some creation components contain utility-like class strings. The migration therefore uses explicit CSS and existing dependencies only.

## Existing route families confirmed

### Public

The source already contains `/`, `/features`, `/pricing`, `/customers`, `/integrations`, `/resources`, `/blog`, `/about`, `/contact` and `/solutions`. Some design targets such as `/models`, `/templates`, `/tools`, `/product-ads`, `/enterprise` and `/solutions/ecommerce` require new public routes or a deliberate mapping to existing pages.

### Customer workspace

The source includes `/app`, `/app/create`, `/app/projects`, `/app/assets`, `/app/templates`, `/app/analytics`, `/app/billing`, `/app/create/image`, `/app/create/video` and `/app/create/product-ad`. These align directly with all 10 user-dashboard references.

### Administration

The source includes `/admin`, `/admin/users`, `/admin/workspaces`, `/admin/providers`, `/admin/models`, `/admin/routing`, `/admin/jobs`, `/admin/queues`, `/admin/plans`, `/admin/payments`, `/admin/moderation`, `/admin/support`, `/admin/infrastructure`, `/admin/security`, `/admin/audit-log` and related operational routes. The 10 admin references are mapped to these existing surfaces rather than invented routes.

## Existing data contracts confirmed

`applications/web/src/lib/route-data.ts` already defines real types and loaders including:

- `DashboardData`
- `ProjectListItem`
- `AssetListItem`
- `AnalyticsData`
- `BillingData`
- `AdminJobRow`
- `AdminQueueRow`
- `AdminWorkerRow`
- `AdminRouteRow`

The implementation plan keeps those contracts and introduces presentation adapters instead of replacing server data logic.

## Known risks found

1. Three presentation layers overlap: `@iss/ui`, global application CSS and local feature-specific styling.
2. Legacy ISS/Lunexa language remains across multiple source files.
3. The largest creation components contain utility-style class strings without a Tailwind build step.
4. Public routes are more generic than the newly designed product-specific pages.
5. Visual regression coverage is not broad enough for a 30-screen migration.
6. Generated screenshots contain illustrative metrics, companies and output examples. They must not be treated as production facts.

## Verification boundary

A full `pnpm install`, `next build` and browser-based Playwright run was not possible from the uploaded archive alone because dependencies were not installed in the archive. This bundle therefore performs static syntax, path, image and archive validation and provides the exact runtime commands the repository owner must execute.
