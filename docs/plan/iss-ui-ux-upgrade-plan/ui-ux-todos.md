# ISS AI Media Platform — UI/UX Upgrade Todo List

Use this checklist with `ui-ux-implementation-plan.md`. Check an item only after implementation, review and required tests are complete.

## 0. Baseline and governance

- [ ] Copy the approved uploaded design specification into repository-root `DESIGN.md`.
- [ ] Remove or avoid a duplicate lowercase `design.md` in the repository.
- [ ] Update `README.md`, `AGENTS.md` and `CLAUDE.md` to reference `DESIGN.md`.
- [ ] Create `docs/ui-ux/current-route-inventory.md`.
- [ ] Create `docs/ui-ux/current-component-inventory.md`.
- [ ] Capture desktop screenshots for every current route.
- [ ] Capture tablet screenshots for every current route.
- [ ] Capture mobile screenshots for every current route.
- [ ] Record dead links and actions.
- [ ] Record overflow and responsive failures.
- [ ] Record data source for each page.
- [ ] Create protected functional smoke tests before visual migration.

## 1. Tokens and typography

- [ ] Rewrite `packages/ui/src/styles/tokens.css` using approved semantic tokens.
- [ ] Add compatibility aliases for current variables.
- [ ] Add canvas, cream, dark-canvas and dark-panel tokens.
- [ ] Add complete success, warning, error, processing and neutral tokens.
- [ ] Replace 4px-only spacing assumptions with approved 8px rhythm.
- [ ] Align border-radius scale.
- [ ] Align elevation scale.
- [ ] Add motion tokens.
- [ ] Add reduced-motion behavior.
- [ ] Add high-contrast and forced-color behavior.
- [ ] Load Inter 300–600 through `next/font`.
- [ ] Enable `ss01` globally.
- [ ] Add automatic tabular numeric styling.
- [ ] Add display and application typography classes.
- [ ] Replace inline logo with reusable brand component variants.
- [ ] Add organic gradient mesh asset and responsive variants.
- [ ] Run contrast tests.
- [ ] Run typography screenshot tests.

## 2. Shared UI library

- [ ] Restyle `Button` variants and sizes.
- [ ] Add `LinkButton`.
- [ ] Add `IconButton`.
- [ ] Add `ButtonGroup`.
- [ ] Restyle `Badge` and `StatusPill`.
- [ ] Restyle cards and sections.
- [ ] Restyle fields and validation states.
- [ ] Add checkbox, radio, switch and segmented controls.
- [ ] Add combobox and command menu.
- [ ] Add dropzone, slider and media input controls.
- [ ] Add tooltip, popover and menu.
- [ ] Add breadcrumbs and pagination.
- [ ] Upgrade table to sortable/filterable/selectable `DataTable`.
- [ ] Add media thumbnail and preview primitives.
- [ ] Add before/after comparison slider.
- [ ] Add `CreditDisplay`, `PlanBadge` and `JobProgress`.
- [ ] Add contextual page states.
- [ ] Add sensitive admin confirmation dialog with reason.
- [ ] Migrate imports from `applications/web/src/components/ui.tsx`.
- [ ] Delete local duplicate UI module after zero imports.
- [ ] Add keyboard/component tests for all primitives.
- [ ] Add visual regression variants for all primitives.

## 3. Shells and routing

- [ ] Create `PublicShell`.
- [ ] Create `AuthShell`.
- [ ] Create `CustomerShell`.
- [ ] Create `AdminShell`.
- [ ] Create `EditorShell`.
- [ ] Create mobile bottom navigation.
- [ ] Create global job tray.
- [ ] Create global command menu.
- [ ] Create workspace switcher.
- [ ] Create contextual credit indicator.
- [ ] Create notification center.
- [ ] Create account menu.
- [ ] Remove inline styles from shell components.
- [ ] Migrate customer canonical routes under `/app`.
- [ ] Add redirects for old customer routes.
- [ ] Update all internal links.
- [ ] Update auth return URLs.
- [ ] Update middleware route matching.
- [ ] Update route tests.
- [ ] Verify shells at 360/768/1024/1440 widths.

## 4. Public website

### Homepage

- [ ] Replace current Lunexa/revenue copy.
- [ ] Build mesh hero.
- [ ] Build creation prompt demo.
- [ ] Add upload entry point.
- [ ] Add transparent starter-credit value.
- [ ] Add proof strip using real or labeled sample data.
- [ ] Add outcome selector.
- [ ] Add product-ad workflow demo.
- [ ] Add platform workflow story.
- [ ] Add model comparison.
- [ ] Add time/cost comparison.
- [ ] Add trending templates.
- [ ] Add measured customer proof.
- [ ] Add pricing preview.
- [ ] Add trust/security section.
- [ ] Add final cream conversion band.

### Specialized pages

- [ ] Redesign `/features`.
- [ ] Redesign `/solutions`.
- [ ] Add all `/solutions/[slug]` pages.
- [ ] Add `/models`.
- [ ] Add public `/templates`.
- [ ] Add public `/tools`.
- [ ] Add dedicated `/tools/[slug]` pages.
- [ ] Redesign `/pricing` with calculator.
- [ ] Redesign `/customers`.
- [ ] Add `/customers/[slug]`.
- [ ] Add `/enterprise`.
- [ ] Redesign `/integrations`.
- [ ] Add integration details.
- [ ] Redesign `/resources`.
- [ ] Add resource detail pages.
- [ ] Redesign `/blog`.
- [ ] Add blog detail pages.
- [ ] Add `/trust`.
- [ ] Add `/status`.
- [ ] Redesign `/about`.
- [ ] Redesign `/contact` with inquiry types.
- [ ] Add privacy, terms, acceptable-use, copyright and refund pages.
- [ ] Add page-specific metadata.
- [ ] Add appropriate structured data.
- [ ] Verify all CTAs and forms.

## 5. Authentication, onboarding and checkout

- [ ] Build shared auth split layout.
- [ ] Redesign login.
- [ ] Redesign signup with minimum fields.
- [ ] Redesign forgot password.
- [ ] Redesign reset password.
- [ ] Redesign verification.
- [ ] Add two-factor page.
- [ ] Add invitation acceptance page.
- [ ] Add restricted-account page.
- [ ] Redesign onboarding goal step.
- [ ] Add experience/defaults step.
- [ ] Add first-project step.
- [ ] Route onboarding into actual creation.
- [ ] Preserve intended destination.
- [ ] Add plan recommendation after first value.
- [ ] Build checkout.
- [ ] Build payment pending state.
- [ ] Build payment failure state.
- [ ] Build purchase success with continue-project CTA.
- [ ] Test keyboard-only auth flow.
- [ ] Test expired and resent links.
- [ ] Test duplicate checkout submission.

## 6. Customer core

### Dashboard

- [ ] Move dashboard to `/app`.
- [ ] Build new-user dashboard state.
- [ ] Build returning-user dashboard state.
- [ ] Build high-usage/team dashboard state.
- [ ] Add continue-working area.
- [ ] Add active jobs.
- [ ] Add recent assets.
- [ ] Add approvals/tasks.
- [ ] Add credit forecast.
- [ ] Remove `StateGrid`.

### Projects and assets

- [ ] Build project grid/list toggle.
- [ ] Add thumbnails and completion.
- [ ] Add project filters and search.
- [ ] Add archive/trash/restore.
- [ ] Build all project-detail tabs.
- [ ] Build asset grid/list toggle.
- [ ] Add asset filters and collections.
- [ ] Add favourites and tags.
- [ ] Add bulk actions.
- [ ] Add asset details drawer.
- [ ] Add versions and related-project data.
- [ ] Add retention and download controls.

### Other customer pages

- [ ] Move templates to `/app/templates`.
- [ ] Redesign brand kits and completeness score.
- [ ] Add product library.
- [ ] Add character library.
- [ ] Add voice library.
- [ ] Add jobs page.
- [ ] Add export center.
- [ ] Add analytics.
- [ ] Add team workspace.
- [ ] Add notifications center.
- [ ] Redesign billing.
- [ ] Redesign settings.
- [ ] Redesign help and support.

## 7. Creation and editor

- [ ] Replace monolithic create screen with create hub.
- [ ] Move model/cost data out of hard-coded arrays.
- [ ] Build image studio.
- [ ] Build result comparison.
- [ ] Build image history and versions.
- [ ] Build video studio.
- [ ] Add beginner/pro modes.
- [ ] Add text-to-video mode.
- [ ] Add image-to-video mode.
- [ ] Add first/last-frame mode.
- [ ] Add reference-video mode.
- [ ] Add product-video mode.
- [ ] Build product-ad stepper.
- [ ] Build product identity locks.
- [ ] Build concept selection.
- [ ] Build storyboard scene cards.
- [ ] Support one-scene regeneration.
- [ ] Build long-video director.
- [ ] Build smart clip joiner.
- [ ] Build visible-watermark workflow.
- [ ] Build voiceover workflow.
- [ ] Build editor shell.
- [ ] Build media rail.
- [ ] Build canvas/preview.
- [ ] Build inspector.
- [ ] Build multitrack timeline.
- [ ] Add autosave status.
- [ ] Add version history.
- [ ] Add export validation.
- [ ] Add mock-provider deterministic progress.
- [ ] Add failed/cancelled/refunded states.

## 8. Admin

### Existing admin routes

- [ ] Redesign overview.
- [ ] Redesign live operations.
- [ ] Redesign users and context drawer.
- [ ] Redesign providers.
- [ ] Redesign models.
- [ ] Redesign pricing simulation.
- [ ] Redesign moderation three-column workspace.
- [ ] Redesign audit log.

### New admin routes

- [ ] Add workspaces.
- [ ] Add roles and permission matrix.
- [ ] Add invitations.
- [ ] Add jobs list/detail.
- [ ] Add queues.
- [ ] Add workers.
- [ ] Add routing rules.
- [ ] Add plans.
- [ ] Add subscriptions.
- [ ] Add credit ledger.
- [ ] Add payments.
- [ ] Add invoices.
- [ ] Add refunds.
- [ ] Add reconciliation.
- [ ] Add projects.
- [ ] Add media.
- [ ] Add storage.
- [ ] Add templates management.
- [ ] Add CMS.
- [ ] Add SEO.
- [ ] Add support.
- [ ] Add abuse and appeals.
- [ ] Add security and compliance.
- [ ] Add analytics.
- [ ] Add promotions.
- [ ] Add referrals and affiliates.
- [ ] Add notifications.
- [ ] Add API and webhook management.
- [ ] Add infrastructure.
- [ ] Add backups.
- [ ] Add incidents.
- [ ] Add platform settings.
- [ ] Add reason/confirmation to all sensitive actions.
- [ ] Test every admin role and permission.

## 9. States, conversion and copy

- [ ] Remove all production `StateGrid` usages.
- [ ] Create a design-system state gallery outside production routes.
- [ ] Add context-specific empty states to every page.
- [ ] Add matching skeletons to every asynchronous page.
- [ ] Add clear errors with retry/recovery.
- [ ] Add permission-denied states.
- [ ] Add offline behavior.
- [ ] Add generation progress and credit reservation messaging.
- [ ] Add credit refund messaging.
- [ ] Add first-result upgrade surface.
- [ ] Add premium-export comparison.
- [ ] Add premium-model comparison.
- [ ] Add credit forecast upgrade trigger.
- [ ] Add team-limit upgrade trigger.
- [ ] Ensure every urgency message is server-backed.
- [ ] Create typed content modules.
- [ ] Review all pricing and renewal copy.
- [ ] Review all error and security copy.

## 10. Accessibility, performance and QA

- [ ] Add Playwright.
- [ ] Add automated accessibility checks.
- [ ] Add screenshot regression suite.
- [ ] Add 360px viewport coverage.
- [ ] Add 768px viewport coverage.
- [ ] Add 1024px viewport coverage.
- [ ] Add 1440px viewport coverage.
- [ ] Test all navigation with keyboard.
- [ ] Test dialogs/drawers focus management.
- [ ] Add accessible alternatives for drag/drop.
- [ ] Verify 44px mobile targets.
- [ ] Verify gradient/dark contrast.
- [ ] Lazy-load media.
- [ ] Split editor bundle.
- [ ] Virtualize large tables/libraries.
- [ ] Establish LCP/CLS/INP budgets.
- [ ] Instrument conversion events.
- [ ] Exclude private prompts/assets from analytics.
- [ ] Run full E2E journey suite.
- [ ] Run design QA against approved references.
- [ ] Remove compatibility aliases and dead CSS.
- [ ] Remove unused renderers and duplicate shells.
- [ ] Confirm no dead links or fake buttons.
- [ ] Complete product, design, accessibility and engineering sign-off.
