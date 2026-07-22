# 3. Detailed Implementation Plan

## Objective

Upgrade the existing application to the approved Kalpivo identity and the 30 new UI directions without breaking working domain logic. The migration must separate visual work from authentication, data access, provider routing, credit accounting, payment reconciliation and worker operations.

## Phase 0 — Establish a reproducible baseline

### Tasks

1. Create a branch from the exact revision represented by the uploaded archive.
2. Copy `.env.example` to a local environment file and configure PostgreSQL, Redis, object storage and any mock provider required by the README.
3. Install dependencies with the repository-declared pnpm version.
4. Execute:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm db:generate
pnpm typecheck
pnpm test
pnpm --filter @iss/web build
```

5. Run the application and capture baseline screenshots for every existing public, user and admin route.
6. Record current failures before changing visual code. Do not attribute existing failures to the design migration.

### Exit criteria

- A clean baseline build result is recorded.
- Critical paths can be opened locally.
- A screenshot and console-error baseline exists.

## Phase 1 — Install the Kalpivo foundation

### Files

- `applications/web/src/app/kalpivo-foundation.css`
- `applications/web/src/lib/brand-config.ts`
- `applications/web/src/components/brand/*`
- `applications/web/public/brand/*`
- `packages/ui/src/styles/tokens.css` where applicable

### Tasks

1. Apply brand tokens without deleting legacy aliases.
2. Change browser metadata, manifest, Open Graph image and visible application name.
3. Use the approved wordmark and sparkle mark on light and dark surfaces.
4. Use Satoshi only through a properly licensed local or hosted font source. Keep Inter as the guaranteed fallback.
5. Preserve `@iss/*` workspace names and infrastructure identifiers.
6. Add a static brand-asset verification script to CI.

### Exit criteria

- No missing logo or manifest asset.
- Existing pages still render.
- Focus rings and semantic colors remain accessible.

## Phase 2 — Add the isolated design-preview system

### Files

- `applications/web/src/app/design-preview/**`
- `applications/web/src/components/kalpivo-v2/**`
- `applications/web/src/data/kalpivo-v2-preview-data.ts`
- `applications/web/public/kalpivo-v2/**`

### Tasks

1. Apply the preview overlay from this bundle.
2. Open `/design-preview` and verify all 30 routes.
3. Compare each preview against its reference image at desktop width.
4. Test 1440, 1280, 1024, 768, 390 and 320 pixel widths.
5. Record approved deviations where a screenshot uses impossible density, unreadable type or fictional data.

### Exit criteria

- All preview routes load without authentication.
- No missing production media asset.
- All previews remain usable on mobile, even when the reference is desktop-only.

## Phase 3 — Consolidate shared shells

### Public shell

Upgrade `PublicShell` and the public navigation first. Required behaviors:

- Kalpivo wordmark on every page.
- Desktop navigation matching Products, Solutions, Models, Templates, Tools and Pricing.
- One dominant spectrum CTA.
- Accessible mobile menu.
- Sticky navigation with a restrained backdrop blur.

### Customer shell

Upgrade `CustomerShell`, `WorkspaceSwitcher`, `GlobalJobTray`, `NotificationCenter`, `AccountMenu` and `MobileBottomNav` together. Required behaviors:

- Selected navigation state uses a thin spectrum edge or subtle gradient, not a full glowing background everywhere.
- Search remains keyboard-accessible.
- Credits, jobs and notifications continue to use live shell data.
- Mobile retains direct access to Home, Create, Projects, Assets and More.

### Admin shell

Upgrade `AdminShell` without combining user and admin navigation. Required behaviors:

- Production/Staging/Development is always visible.
- Dangerous operations remain visually distinct.
- Operational density is higher than the customer dashboard.
- Status relies on text and icon in addition to color.

## Phase 4 — Frontend public website

Implement in this dependency order:

1. Homepage `/`
2. Features `/features`
3. Pricing `/pricing`
4. Customers `/customers`
5. New product ads page `/product-ads`
6. New models catalog `/models`
7. New templates marketplace `/templates`
8. New tools directory `/tools`
9. Ecommerce solution `/solutions/ecommerce`
10. Enterprise `/enterprise`

### Implementation rules

- Public model pages must describe customer-facing capabilities, not expose provider credentials, internal routing or admin-only pricing rules.
- Pricing cards must be generated from one server-side plan source. Do not duplicate plan values in the page component.
- Customer metrics and logos must be verified before publication.
- The page should use actual UI previews and provided production assets rather than embedding the full generated screenshot.
- Use semantic heading structure and descriptive alt text.
- Limit the strongest spectrum gradient to primary conversion moments and key visual anchors.

## Phase 5 — Customer workspace core

### `/app`

Bind the new home presentation to `DashboardData`:

- `activeJobCount` → active jobs.
- `projectCount` → projects.
- `assetCount` → assets.
- `creditSeries` → usage trend.
- `recentProjects` and `recentJobs` → continuation panels.
- Shell credit balance → available credits card.

Do not display mock brand-kit completeness or campaign performance unless a real loader returns those values.

### `/app/create`

Use the existing task list as the source of truth. Add:

- Required inputs.
- Estimated duration.
- Credit estimate.
- Recommended badge based on actual workspace context.
- Live queue snapshot from jobs if available.

### `/app/projects`

Keep `getProjectsForUser`. Add status and thumbnails only when those values exist or can be derived safely. Do not invent collaborator counts or completion percentages.

### `/app/assets`

Keep upload and asset APIs. Add:

- Folder navigation.
- Type, origin, model and date filters.
- Detail drawer.
- Prompt/model provenance when stored.
- Optimized thumbnails served from storage rather than full originals.

## Phase 6 — Creation studios

### Image Studio

Refactor `components/creation/ImageStudio.tsx` into:

- `ImagePromptPanel`
- `ReferenceImagePicker`
- `ImageModelSettings`
- `ImageCostSummary`
- `GenerationCanvas`
- `GenerationHistory`
- `ResultActions`

Replace utility-like class strings with CSS modules or the shared Kalpivo class system. Preserve all existing generation behavior and request contracts.

### Video Studio

Refactor the video page into:

- Mode selector.
- Video settings.
- Scene canvas.
- Storyboard strip.
- Scene properties.
- Render settings.
- Timeline.

Do not show scene replacement, extension, audio or frame-rate controls until supported by the current backend contract.

### Product Ad Builder

Preserve the defined flow:

```text
Product → Campaign → Concept → Storyboard → Generate → Edit → Export
```

Split the existing large component by step and store step state in one reducer or form controller. Every generation action must show estimated and reserved credits before submission.

## Phase 7 — Templates, analytics and billing

### Templates

Use one template data contract for public and authenticated marketplaces. The authenticated version may add saved state, brand compatibility and one-click workflow launch.

### Analytics

The existing `AnalyticsData` supports credits used, generation count, turnaround and failure rate. Display those first. Add campaign engagement, channel distribution or conversion only after a verified analytics pipeline exists.

### Billing

Bind to `BillingData` and billing package values. Preserve:

- Available and reserved credits.
- Plan renewal date.
- Credit ledger.
- Invoice numbers, currencies and statuses.
- Payment method security boundaries.

Never hardcode the mock plan prices from the screenshots into production.

## Phase 8 — Admin operational surfaces

### Overview

Keep real Prisma queries. Add missing metrics only after their source is defined:

- Provider cost.
- Gross margin.
- New and active users.
- Queue depth and failure rate.
- Storage and incidents.

### Users and workspaces

Preserve server-side pagination and filters. Use drawers for detail. Sensitive actions must require reason, scope, confirmation and audit logging.

### Providers and models

Keep the existing client components and API routes. Redesign presentation around current schemas. Do not display sample API keys, provider URLs or spend values.

### Routing

Bind to `AdminRouteRow` and current routing configuration. Add simulations only if an existing API can perform a non-mutating evaluation.

### Jobs, queues and workers

Unify visual language across the three routes while keeping route responsibilities separate. Job details must include credit reservation/settlement and retry evidence when available.

### Billing and revenue

Do not merge financial queries into one client-heavy page. Create shared cards and charts while keeping server loaders in the existing plan, subscription, payment, invoice and reconciliation routes.

### Trust and support

Keep moderation and support records separate in the data model, but permit a contextual support panel after permission checks. Every moderation action must create an audit event.

### Infrastructure, security and audit

Use real health endpoints and backup verification. A backup is not “healthy” merely because a file exists; show last successful restore verification when available.

## Phase 9 — Asset pipeline

1. Copy `assets/production/applications/web/public/kalpivo-v2` to `applications/web/public/kalpivo-v2`.
2. Serve WebP by default and retain JPG fallbacks.
3. Replace cropped reference assets with final product photography when available.
4. Keep SVG backgrounds for scalable banners.
5. Use responsive image sizes and avoid loading large hero images below the fold.
6. Add `sharp`-based processing to the application upload pipeline rather than processing in React.

## Phase 10 — Accessibility and responsive QA

- WCAG AA contrast for text and controls.
- 44×44 touch targets for mobile primary actions.
- Keyboard operation for navigation, drawers, dialogs, tabs, filters and editors.
- Visible focus states using Ocean Blue and Violet.
- Reduced-motion handling.
- Screen-reader labels for icon-only buttons.
- Mobile alternatives for dense tables.
- No information conveyed only by color.

## Phase 11 — Visual regression and release

1. Add Playwright screenshots for all 30 target routes.
2. Run accessibility scans on at least the primary route in each family.
3. Release behind route-level feature flags.
4. Start with internal admin users, then customer workspace beta, then public pages.
5. Monitor client errors, conversion events, generation completion, support tickets and layout shift.
6. Keep the old shell available for one deployment window.

## Recommended pull request sequence

1. Brand assets and tokens.
2. Preview routes and production media.
3. Public shell.
4. Customer shell.
5. Admin shell.
6. Homepage and public features.
7. Public pricing and customers.
8. Public product pages.
9. Customer home, create and projects.
10. Assets and templates.
11. Image Studio.
12. Video Studio.
13. Product Ad Builder.
14. Analytics and billing.
15. Admin overview, users and workspaces.
16. Providers, models and routing.
17. Jobs, queues and workers.
18. Commercial admin.
19. Trust, support, infrastructure and audit.
20. Final removal of obsolete styling and legacy brand strings.
