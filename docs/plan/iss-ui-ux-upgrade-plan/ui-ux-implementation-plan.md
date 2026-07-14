# ISS AI Media Platform — UI/UX Upgrade Implementation Plan

## 1. Purpose

This plan upgrades the current `applications/web` experience to the approved AI Media Platform design system. It is not a greenfield rewrite. It preserves working authentication, database, queue, billing, provider, project and asset behavior while replacing the current visual architecture, information architecture, page composition and interaction quality.

The updated root `DESIGN.md` is the visual and UX source of truth. Engineering decisions must preserve its core rules:

- Organic gradient mesh on marketing heroes.
- One dominant indigo conversion CTA per marketing band.
- Deep-navy product/editor surfaces.
- Thin editorial display typography and tabular numerics.
- Pill-shaped primary actions.
- Honest value proof and ethical urgency.
- Task-first customer workflows.
- Evidence-first admin workflows.
- Mobile-specific interaction models rather than compressed desktop screens.

## 2. Static audit of the current UI

The following findings are based on the uploaded repository snapshot.

### 2.1 Product and content mismatch

**Evidence**

- `applications/web/src/data/marketing-configs.ts` describes “Lunexa,” subscriptions, revenue operations, churn and recurring revenue.
- `applications/web/src/components/marketing-renderer.tsx` renders a fake revenue dashboard rather than an AI media creation workflow.
- The approved design specification describes an AI media creation, editing, project, export and collaboration platform.

**Impact**

The public site communicates the wrong product, the wrong customer outcomes and the wrong proof. It cannot create purchase intent for image generation, video generation, product advertisements, editing or media workflows.

### 2.2 Competing component and token systems

**Evidence**

- Shared components exist in `packages/ui/src/components/*`.
- A second local component system exists in `applications/web/src/components/ui.tsx`.
- A large third styling layer exists in `applications/web/src/app/styles.css`.
- `packages/ui/src/styles/tokens.css` defaults to a dark purple/cyan system with a 4px spacing base, while the approved design uses white/cream marketing surfaces, indigo `#533afd`, deep navy and an 8px spacing rhythm.

**Impact**

Buttons, cards, tables, typography, radii, status colors and responsive behavior will remain inconsistent unless the systems are consolidated before page redesign.

### 2.3 Shell duplication and inline styling

**Evidence**

- `applications/web/src/components/AppShell.tsx` defines customer and admin shells with extensive inline styles.
- `applications/web/src/components/dashboard-shell.tsx` defines another dashboard shell.
- `applications/web/src/components/marketing-shell.tsx` defines a separate public shell.

**Impact**

Navigation, mobile behavior, accessibility, theming and account controls are difficult to maintain and visually diverge between pages.

### 2.4 Generic page generation instead of page-specific composition

**Evidence**

- Most public pages are one-line wrappers around `MarketingRenderer` and `marketingConfigs`.
- Pages such as pricing, customers, integrations, blog and contact therefore share nearly identical structure even though their user goals are different.

**Impact**

The site cannot deliver specialized comparison, case-study, template, pricing-calculator, integration or editorial experiences.

### 2.5 Demonstration states are rendered on production pages

**Evidence**

- `StateGrid` in `applications/web/src/components/PagePrimitives.tsx` deliberately renders empty, loading, error and permission examples together.
- It is included in dashboard, assets, billing and admin overview pages.

**Impact**

Real pages display design-system demonstrations rather than context-appropriate states. This lowers trust and creates incorrect semantics.

### 2.6 Customer creation experience is monolithic and engineering-led

**Evidence**

- `applications/web/src/app/(dashboard)/create/CreateStudioClient.tsx` mixes text, image and mock video generation in one form and one jobs table.
- Model IDs and cost values are hard-coded.
- The experience is model-first rather than task-first.

**Impact**

Users cannot naturally move through product ads, image generation, video generation, editing, joining, watermark workflows or export preparation.

### 2.7 Asset, project and billing pages are operationally thin

**Evidence**

- Assets are primarily presented as a table in `applications/web/src/app/(dashboard)/assets/page.tsx`.
- Dashboard is a compact set of counts, two cards and a job list.
- Billing does not yet provide the complete plan, forecast, ledger, top-up, payment-method and invoice experience defined by the design.

**Impact**

The platform lacks the visual ownership, progress, reuse and value clarity required for retention and upgrades.

### 2.8 Admin coverage is incomplete

Current routes cover overview, live operations, users, providers, models, pricing, moderation and audit log. Missing or incomplete operational surfaces include workspaces, roles, jobs, queue detail, workers, plans, subscriptions, credit ledger, payments, invoices, refunds, reconciliation, projects, media, storage, support, CMS, SEO, analytics, promotions, referrals, notifications, API/webhooks, security, infrastructure, backups, incidents and settings.

### 2.9 UI testing is insufficient

The repository includes backend/unit/integration tests, but the inspected test inventory does not provide complete Playwright journeys, automated accessibility coverage, responsive screenshot regression or page-level interaction tests for the target design.

---

## 3. Architecture decisions before visual work

### 3.1 Canonical design document

- Replace repository-root `DESIGN.md` with the approved updated design specification.
- Do not keep both `DESIGN.md` and `design.md` on Linux; use `DESIGN.md` as the canonical repository file.
- Update `README.md`, `AGENTS.md`, `CLAUDE.md` and all planning references to point to `DESIGN.md`.
- Add a design change log section to `DESIGN.md`; do not scatter design rules across page files.

### 3.2 Canonical component system

Use `packages/ui` as the only base design-system package.

- Move useful behavior from `applications/web/src/components/ui.tsx` into `packages/ui`.
- Deprecate and then delete the local duplicate once all imports are migrated.
- Keep application-specific composed components in `applications/web/src/components`, but they must be built from `@iss/ui` primitives.
- Keep route-specific components beside their routes.

### 3.3 Styling strategy

Do not perform a Tailwind migration during this redesign unless separately approved. It would add unrelated risk.

Use:

- `packages/ui/src/styles/tokens.css` for global semantic design tokens.
- `packages/ui/src/styles/components.css` for shared primitive styling.
- `applications/web/src/app/styles.css` only for app-level shells, marketing sections and legacy compatibility during migration.
- Route-level CSS Modules for complex studios/editors where global selectors would become unsafe.

### 3.4 Route separation

Move authenticated customer pages under `/app` so public SEO pages can use `/templates` and `/tools` without collisions.

Canonical mapping:

- `/dashboard` → `/app`
- `/create` → `/app/create`
- `/projects` → `/app/projects`
- `/assets` → `/app/assets`
- `/templates` authenticated route → `/app/templates`
- `/brand-kits` → `/app/brand`
- `/tools` authenticated route → `/app/tools`
- `/billing` → `/app/billing`
- `/settings` → `/app/settings`
- `/help` → `/app/help`

Maintain temporary redirects for old bookmarked URLs.

### 3.5 Data and mock boundaries

- Do not hard-code commercial values, balances, plan entitlements or provider capabilities in visual components.
- Define typed view models in `applications/web/src/data` or shared contracts.
- Continue using the mock AI provider for generation outputs until real provider credentials are configured.
- Projects, assets, jobs, billing, users, settings and admin data must use actual application APIs/database services.
- Mock visual fixtures are allowed only for public demonstrations and explicit Storybook/test states.

---

# 4. Phased execution plan

## Phase 0 — Baseline capture and migration safety

### Objective

Create an objective before-state and protect working behavior before changing the visual architecture.

### Files to inspect or create

- `applications/web/src/app/**/page.tsx`
- `applications/web/src/components/*`
- `applications/web/src/app/styles.css`
- `packages/ui/src/**/*`
- `tests/unit/pages.test.ts`
- `tests/unit/web-routes.test.ts`
- New: `docs/ui-ux/current-route-inventory.md`
- New: `docs/ui-ux/current-component-inventory.md`
- New: `docs/ui-ux/visual-baseline/`

### Work

1. Start the existing web application against seeded development data.
2. Capture desktop, tablet and mobile screenshots for every current public, auth, customer and admin route.
3. Record broken layouts, overflow, dead actions, duplicate controls and content mismatches.
4. Export a route inventory with authentication role, data source, page owner and redesign status.
5. Export a component inventory with current import count and replacement target.
6. Add temporary analytics identifiers to major current actions if absent, so conversion changes can be compared later.
7. Freeze functional behavior: document signup, login, project creation, generation, asset creation, billing and admin actions that must not regress.

### Exit criteria

- Every current route has a baseline screenshot.
- Every route has a named owner and migration target.
- Existing critical flows have repeatable smoke tests.

---

## Phase 1 — Design tokens, typography and global visual foundation

### Objective

Make the approved design tokens executable before redesigning screens.

### Modify

- `DESIGN.md`
- `packages/ui/src/styles/tokens.css`
- `packages/ui/src/styles/components.css`
- `applications/web/src/app/layout.tsx`
- `applications/web/src/app/styles.css`
- `applications/web/src/components/brand.tsx`
- `applications/web/src/components/AppShell.tsx`

### Exact changes

1. Replace dark-default tokens with approved semantic tokens:
   - `--color-primary: #533afd`
   - `--color-primary-deep: #4434d4`
   - `--color-primary-press: #2e2b8c`
   - `--color-brand-dark-900: #1c1e54`
   - `--color-ink: #0d253d`
   - canvas, canvas-soft, canvas-cream, dark-canvas, dark-panel, hairline and semantic states.
2. Preserve aliases for old variables during migration, then remove them after all routes move.
3. Change spacing documentation and tokens to the approved 8px rhythm with fine 2/4/12px values.
4. Align radii to 4/6/8/12/16/20/pill.
5. Add approved elevation levels.
6. Load Inter weights 300–600 using `next/font` in `applications/web/src/app/layout.tsx`.
7. Apply `ss01` globally and `tnum` through a numeric utility class/component.
8. Add typography utility classes matching the approved scale.
9. Add focus-ring, high-contrast, reduced-motion and forced-colors tokens.
10. Rebuild the logo/brand component without inline styles and provide light, dark, compact and wordmark variants.
11. Create the organic marketing mesh as an SVG/CSS asset with mobile art direction; do not use an unrelated flat purple gradient.

### Testing

- Token snapshot test.
- Light/dark surface contrast checks.
- Typography rendering screenshots.
- Reduced-motion verification.
- Numeric alignment test using mixed digit widths.

### Exit criteria

Every shared component can render correctly on light, cream and deep-navy surfaces without page-specific color overrides.

---

## Phase 2 — Shared component library consolidation

### Objective

Build one stable component set that can produce all approved marketing, customer and admin experiences.

### Modify

- `packages/ui/src/index.ts`
- `packages/ui/src/components/Button.tsx`
- `Badge.tsx`, `Card.tsx`, `Input.tsx`, `Table.tsx`, `Tabs.tsx`, `Dialog.tsx`, `Drawer.tsx`, `Toast.tsx`, `Feedback.tsx`, `Chart.tsx`
- `packages/ui/src/styles/components.css`
- Deprecate `applications/web/src/components/ui.tsx`

### Create shared primitives

- `IconButton`
- `LinkButton`
- `ButtonGroup`
- `SegmentedControl`
- `Combobox`
- `CommandMenu`
- `Checkbox`, `RadioGroup`, `Switch`
- `FileDropzone`
- `Slider`
- `Tooltip`, `Popover`, `Menu`
- `Breadcrumbs`
- `Pagination`
- `Stat`
- `ProgressSteps`
- `JobProgress`
- `CreditDisplay`
- `PlanBadge`
- `MediaThumbnail`
- `MediaPreview`
- `ComparisonSlider`
- `DataTable` with selection, sorting, filtering and row actions
- `PageState` variants for empty, loading, error, permission, offline and success
- `ConfirmActionDialog` requiring reason for sensitive admin actions

### Rules

- All components require visible focus treatment.
- Loading buttons must retain label width.
- Disabled actions must explain why through adjacent text or tooltip.
- Status must always combine icon, text and color.
- Numeric content uses tabular figures automatically through `Stat`, `CreditDisplay` and monetary cells.
- Shared components must not contain product-specific copy.

### Migration

1. Add shared replacements.
2. Migrate imports page by page.
3. Mark local duplicate exports deprecated.
4. Delete `applications/web/src/components/ui.tsx` only after zero imports remain.

### Tests

- Component behavior tests.
- Keyboard navigation.
- Dialog focus trap and restoration.
- Drawer escape/overlay behavior.
- Form error association.
- Table screen-reader labeling.
- Visual regression for all variants.

---

## Phase 3 — Public, authentication, customer and admin shells

### Objective

Create predictable global navigation and responsive behavior before rebuilding content pages.

### Replace or refactor

- `applications/web/src/components/AppShell.tsx`
- `applications/web/src/components/marketing-shell.tsx`
- `applications/web/src/components/dashboard-shell.tsx`
- `applications/web/src/app/(public)/layout.tsx`
- `applications/web/src/app/(dashboard)/layout.tsx`
- `applications/web/src/app/(admin)/layout.tsx`
- `applications/web/src/middleware.ts`

### Create

- `applications/web/src/components/shells/PublicShell.tsx`
- `AuthShell.tsx`
- `CustomerShell.tsx`
- `AdminShell.tsx`
- `EditorShell.tsx`
- `MobileBottomNav.tsx`
- `GlobalJobTray.tsx`
- `GlobalCommandMenu.tsx`
- `WorkspaceSwitcher.tsx`
- `CreditIndicator.tsx`
- `NotificationCenter.tsx`
- `AccountMenu.tsx`

### Public shell

- Transparent navigation over mesh at page top; solid white after scroll.
- Product, Solutions, Models, Templates, Tools, Resources and Pricing navigation.
- Sign in plus one primary “Start creating” CTA.
- Accessible mobile menu with full-screen sheet.
- Footer with product, solutions, resources, company and legal groups.

### Auth shell

- Split desktop composition with product proof on the left and focused form on the right.
- Mobile hides decorative proof and keeps trust statement.
- Never show aggressive purchase pressure on password/security screens.

### Customer shell

- Desktop sidebar for Home, Create, Projects, Assets, Templates, Brand, Tools and Analytics.
- Secondary Jobs, Billing, Settings and Help.
- Global create control, credits, notifications, workspace selector and job tray.
- Mobile bottom navigation: Home, Create, Projects, Assets, More.
- Maintain selected state, keyboard navigation and compact sidebar mode.

### Admin shell

- Group navigation into Overview, People, AI Operations, Business, Content, Trust and Platform.
- Show current environment and system condition.
- Provide global entity search and critical-alert access.
- Avoid marketing mesh and decorative animation.

### Routing work

- Create `/app` route group and migrate customer pages.
- Add permanent or temporary redirects in `next.config.ts` or middleware.
- Update every internal `Link` and post-login return path.
- Update auth helpers in `applications/web/src/lib/page-auth.ts`.
- Update route tests.

### Exit criteria

All shells work at 360px, 768px, 1024px and 1440px, with no content clipping or unreachable actions.

---

## Phase 4 — Public website redesign

### Objective

Replace the wrong generic revenue-operations site with an AI media platform that creates desire, demonstrates value and converts ethically.

### Remove or replace

- Replace content in `applications/web/src/data/marketing-configs.ts`.
- Retire the one-layout-fits-all behavior in `applications/web/src/components/marketing-renderer.tsx`.
- Keep reusable sections, but assemble page-specific compositions.

### Create section components

`applications/web/src/components/marketing/`

- `GradientHero.tsx`
- `CreationPromptDemo.tsx`
- `ProductWorkflowDemo.tsx`
- `ProofStrip.tsx`
- `OutcomeSelector.tsx`
- `FeatureStory.tsx`
- `ModelComparison.tsx`
- `TemplateCarousel.tsx`
- `BeforeAfter.tsx`
- `CostComparison.tsx`
- `CaseStudyCard.tsx`
- `PricingPreview.tsx`
- `CreditCalculator.tsx`
- `TrustPanel.tsx`
- `EthicalUrgencyBanner.tsx`
- `FinalConversionBand.tsx`

### Homepage `applications/web/src/app/page.tsx`

Implement this order:

1. Mesh hero with “One product. An entire campaign.”
2. Interactive creation prompt and upload entry.
3. Trust facts and transparent starter-credit message.
4. Outcome selector.
5. Product advertisement workflow demo.
6. Generate–edit–organize–collaborate–export story.
7. Model comparison.
8. Time/cost comparison.
9. Trending templates.
10. Measured customer proof.
11. Pricing preview.
12. Trust/security.
13. Final cream conversion band.

### Specialized public routes

Refactor existing pages and create missing routes:

- `/features`: workflow story, not generic cards.
- `/solutions`: solution index.
- `/solutions/[slug]`: ecommerce, FMCG, agencies, creators, marketing teams, local business and social media.
- `/models`: human-readable model catalog and compare flow.
- `/templates`: public template marketplace.
- `/tools`: free-tool index.
- `/tools/[slug]`: dedicated SEO/upload pages.
- `/pricing`: plan comparison and usage calculator.
- `/customers` and `/customers/[slug]`: measurable case studies.
- `/enterprise`: governance and sales proof.
- `/integrations`: categorized directory and detail drawer/pages.
- `/resources` and `/resources/[slug]`.
- `/blog` and `/blog/[slug]`.
- `/trust`, `/status`, `/about`, `/contact`.
- Legal pages: privacy, terms, acceptable use, copyright and refund policy.

### Conversion requirements

- Use real or explicitly labeled sample metrics.
- One primary CTA per section.
- Show exact limits and renewal behavior.
- Any countdown must use a server expiry and remain expired when finished.
- Annual saving must be mathematically correct.
- No fake user activity notifications.

### SEO and performance

- Page-specific metadata and canonical URL.
- Structured data where appropriate.
- Static rendering for durable marketing content.
- Responsive, art-directed media.
- Avoid autoplay video unless muted, lightweight and user-controlled.

---

## Phase 5 — Authentication, onboarding and purchase funnel

### Objective

Create a calm, trustworthy flow that gets users to a real first result before asking for payment.

### Refactor current routes

- `applications/web/src/app/(public)/login/page.tsx`
- `signup/page.tsx`
- `forgot-password/page.tsx`
- `reset-password/page.tsx`
- `verification/page.tsx`
- `onboarding/page.tsx`

### Create

- `applications/web/src/app/(auth)/layout.tsx`
- Reorganize existing pages into `(auth)` without changing public URL.
- `/two-factor`
- `/invite/[token]`
- `/account-restricted`
- `/checkout`
- `/purchase/success`
- Auth components: `AuthCard`, `AuthProofPanel`, `PasswordStrength`, `OtpInput`, `SocialLogin`, `SecurityNotice`.

### Signup sequence

1. Name, email, password and terms only.
2. Verify email.
3. Ask creation goal.
4. Ask experience/default output platform.
5. Start first project.
6. Generate a usable preview with mock AI provider.
7. Recommend a plan only when the user has seen value.
8. Continue directly to project/export after purchase.

### Checkout requirements

- Two-column desktop; sticky summary mobile.
- Show plan, billing cadence, credits, renewal date, taxes and total.
- Coupon state with clear success/error.
- Payment security and cancellation language.
- Do not grant credits based only on browser redirect.

### Purchase success

Show benefits unlocked, credits added, invoice link and “Continue my campaign.” Do not send the customer to an empty dashboard.

### Tests

- Return-to-intended-route.
- Failed authentication.
- Resend/expiry states.
- Password accessibility.
- Checkout keyboard flow.
- Duplicate submission protection.
- Payment pending/failure/success.

---

## Phase 6 — Customer dashboard, projects, assets and account surfaces

### Objective

Make the customer feel ownership, visible progress and clear value every time they enter the app.

### Dashboard

Refactor `applications/web/src/app/(dashboard)/dashboard/page.tsx` into `/app/page.tsx`.

Create lifecycle-aware variants:

- New user: first project, checklist, templates and starter credits.
- Returning user: continue work, active jobs, recent assets and tasks.
- High-usage/team user: approvals, forecast, performance and optimization.

Remove `StateGrid`. Render exactly one context-specific state.

### Projects

Refactor:

- `projects/page.tsx`
- `projects/ProjectsClient.tsx`
- `projects/[projectId]/page.tsx`

Add grid/list views, thumbnails, completion, collaborators, running jobs, asset counts, export status and archive/trash/restore.

Project detail tabs:

- Overview
- Storyboard
- Generations
- Editor
- Assets
- Exports
- Comments
- Activity
- Settings

### Assets

Replace the table-only page with:

- Grid/list toggle.
- Search, filters, collections, favourites and bulk actions.
- Media thumbnail component.
- Details drawer with prompt, model, metadata, versions, related projects, retention and downloads.
- Keep table mode for power users.

### Templates in app

Move to `/app/templates` and add recommended, recent, saved and brand-compatible sections. Use a detail drawer with required inputs and credit estimate.

### Brand kit

Refactor `BrandKitsClient.tsx` into visual sections for logos, colors, fonts, voice, CTAs, claims, product references and restrictions. Add completeness and compliance indicators.

### Create new customer routes

- `/app/products`
- `/app/characters`
- `/app/voices`
- `/app/jobs`
- `/app/exports`
- `/app/analytics`
- `/app/team`
- `/app/notifications`

### Billing

Refactor `billing/page.tsx` to include current plan, available/reserved credits, renewal, forecast, usage by tool, top-up packs, payment methods, invoices and understandable ledger entries.

### Settings/help

- Settings: profile, account, brand preferences, security, sessions, notifications, connected apps, API, privacy and data.
- Help: search, tutorials, system status, tickets, contextual issue reporting and automatic job attachment.

---

## Phase 7 — Creation studios and editor

### Objective

Replace the monolithic create form with task-first, outcome-focused creative tools.

### Create hub

Move `CreateStudioClient.tsx` behavior behind a new hub at `/app/create`.

Hub cards:

- Product advertisement
- Generate video
- Animate image
- Generate image
- Long video
- Join clips
- Voiceover
- Remove visible watermark

Each card shows required input, expected duration, credit estimate and output example.

### Image studio `/app/create/image`

Three-column desktop:

- Left: prompt, references, model, aspect ratio, style, output count, negative prompt, seed, brand/product locks.
- Center: large result canvas and compare mode.
- Right: history, versions and metadata.
- Bottom: variations.

### Video studio `/app/create/video`

Modes:

- Text to video
- Image to video
- First/last frame
- Reference video
- Product video

Provide beginner/pro modes and exact pre-generation credit estimate.

### Product ad builder `/app/create/product-ad`

Stepper:

1. Product
2. Campaign
3. Concepts
4. Storyboard
5. Generate
6. Edit
7. Export

Scene cards show purpose, image, copy, duration, model, cost, generation state and approval. Users can regenerate one scene instead of the complete campaign.

### Long-video director `/app/create/director`

Storyboard-first layout with story structure, character/product/location references, scene board, selected-scene controls and total projected cost.

### Smart joiner `/app/create/joiner`

Select clips, arrange, analyze seams, fix motion/color/audio mismatch and export.

### Watermark tool `/app/create/watermark`

Focused upload, detection, region selection, process, before/after and export. Include ownership confirmation and honest unsupported/error state.

### Editor `/app/editor/[projectId]`

Create an `EditorShell` with:

- Top bar: project, save, undo/redo, collaborators, export.
- Left rail: assets, scenes, text, audio, brand, AI tools.
- Center preview canvas.
- Right properties inspector.
- Bottom multitrack timeline.

Use CSS Modules and split editor state into focused stores/hooks. Autosave and version history must be visible.

### Mock API behavior

- Use provider capability data from backend contracts.
- Mock provider can generate realistic job progress and fixture output.
- Never fake completed state before backend job status changes.
- Failure, cancellation and credit refund messaging must match actual job records.

---

## Phase 8 — Complete admin redesign

### Objective

Give each admin role a safe, evidence-rich operational workspace.

### Refactor existing

- `/admin`
- `/admin/live`
- `/admin/users`
- `/admin/providers`
- `/admin/models`
- `/admin/pricing`
- `/admin/moderation`
- `/admin/audit-log`

### Create routes

People:

- `/admin/workspaces`
- `/admin/roles`
- `/admin/invitations`

AI operations:

- `/admin/jobs`
- `/admin/jobs/[jobId]`
- `/admin/queues`
- `/admin/workers`
- `/admin/routing`

Business:

- `/admin/plans`
- `/admin/subscriptions`
- `/admin/credits`
- `/admin/payments`
- `/admin/invoices`
- `/admin/refunds`
- `/admin/reconciliation`

Content and media:

- `/admin/projects`
- `/admin/media`
- `/admin/storage`
- `/admin/templates`
- `/admin/cms`
- `/admin/seo`

Trust and support:

- `/admin/support`
- `/admin/abuse`
- `/admin/appeals`
- `/admin/security`
- `/admin/compliance`

Growth:

- `/admin/analytics`
- `/admin/promotions`
- `/admin/referrals`
- `/admin/affiliates`
- `/admin/notifications`

Platform:

- `/admin/api`
- `/admin/webhooks`
- `/admin/infrastructure`
- `/admin/backups`
- `/admin/incidents`
- `/admin/settings`

### Interaction pattern

- Table/list for discovery.
- Right drawer for inspection.
- Full page for complex configuration.
- Confirmation dialog with effect summary and reason for sensitive changes.
- Before/after values in audit history.
- Permission checks at route and action level.

### Existing admin page improvements

- Overview: revenue, provider cost, gross margin, users, jobs, queues, storage, incidents and priority rail.
- Users: full context drawer across identity, credits, payments, projects, jobs, security, moderation and support.
- Providers: health, latency, spend, credentials, webhooks, failover and connection test.
- Models: capabilities, cost, customer credits, margin, quality, speed and test sandbox.
- Moderation: queue, preview and policy/action columns.
- Pricing: simulation with margin protection and impact preview.

---

## Phase 9 — State design, copy, conversion and ethical urgency

### Objective

Make every state clear and persuasive without manipulative dark patterns.

### Replace `StateGrid`

- Delete production usages.
- Keep a Storybook/design-system route if teams need to view all states.
- Each page gets context-specific empty, loading, error, permission and success states.

### Generation states

Always show:

- Current step.
- Progress or indeterminate state.
- Estimated time when supportable.
- Credits reserved.
- Cancel availability.
- What happens to credits after failure.

### Upgrade moments

Implement reusable upgrade surfaces triggered by real context:

- After first result.
- Before premium-resolution export.
- When premium model selected.
- When credit forecast predicts interruption.
- When team collaboration exceeds plan.

Each surface must show current capability versus unlocked capability and exact pricing/renewal terms.

### Ethical FOMO components

- Real trending usage.
- Real queue condition.
- Real offer expiry.
- Real annual saving.
- Real incomplete-project progress.
- Real pending review count.

All time-sensitive values come from server data. Never reset timers on refresh.

### Copy system

Create `applications/web/src/content/` with typed content for marketing, auth, upgrade, empty and error messages. Prevent important conversion/security copy from being buried in JSX.

---

## Phase 10 — Accessibility, performance, analytics and release

### Accessibility

- WCAG 2.2 AA minimum.
- 44px mobile targets.
- Logical heading hierarchy.
- Keyboard access to menus, drawers, editor controls and timeline actions.
- Accessible drag-and-drop alternatives.
- Captions/transcripts for promotional video.
- Announced job progress without excessive live-region noise.
- Contrast validation on gradient and dark surfaces.

### Performance

- Public LCP target under 2.5s on representative mobile network.
- Avoid loading editor code on non-editor pages.
- Lazy-load media previews.
- Generate responsive image sizes.
- Virtualize large asset/admin tables.
- Keep global job tray lightweight.
- Use server components for read-heavy pages.

### Analytics

Define events for:

- Hero CTA.
- Workflow selection.
- Upload start/complete.
- First job submitted/completed.
- Result viewed.
- Editor opened.
- Export attempted/completed.
- Upgrade shown/accepted/dismissed.
- Checkout started/completed/failed.
- Help opened and ticket submitted.

Do not collect prompts or private asset names in analytics by default.

### Test stack

Add:

- Playwright for complete browser journeys.
- Automated accessibility checks.
- Visual screenshot baselines at mobile/tablet/desktop.
- Component tests for shared UI.
- Route and permission matrix tests.
- Mock provider deterministic fixtures.

### Required E2E journeys

1. Visitor → signup → verification → onboarding → first image result.
2. First result → plan recommendation → checkout → continue project.
3. Returning user → project → generation → editor → export.
4. Failed generation → refund explanation → retry.
5. Asset upload → project assignment → details/version/download.
6. Team invite → comment → review → approval.
7. Admin provider configuration → model test → job inspection.
8. Admin user support investigation without unauthorized action.
9. Mobile create, job review and download.
10. Keyboard-only login, generation and export.

### Rollout

1. Release tokens/components behind a design feature flag.
2. Migrate shells.
3. Release public site.
4. Release auth/checkout.
5. Release customer core.
6. Release studios/editor.
7. Release admin groups.
8. Remove compatibility CSS and dead components.
9. Compare conversion, completion, errors and support volume.
10. Complete post-release design QA.

---

# 5. File-level migration map

## Existing files requiring major replacement

| File | Required change |
|---|---|
| `applications/web/src/data/marketing-configs.ts` | Replace revenue-operations content with AI media content; eventually split into typed page content modules. |
| `applications/web/src/components/marketing-renderer.tsx` | Break generic renderer into reusable sections and page-specific compositions. |
| `applications/web/src/components/marketing-shell.tsx` | Replace with full public navigation, sticky behavior, mobile sheet and production footer. |
| `applications/web/src/components/AppShell.tsx` | Split customer/admin responsibilities; remove inline styles. |
| `applications/web/src/components/dashboard-shell.tsx` | Merge useful behavior into canonical shells and delete duplicate. |
| `applications/web/src/components/ui.tsx` | Migrate useful components into `@iss/ui`, then delete. |
| `applications/web/src/components/PagePrimitives.tsx` | Keep page heading utilities; remove `StateGrid` from production architecture. |
| `applications/web/src/app/styles.css` | Convert into app-shell/marketing compatibility layer; eliminate duplicate primitive styling. |
| `packages/ui/src/styles/tokens.css` | Replace with approved tokens and compatibility aliases. |
| `packages/ui/src/styles/components.css` | Restyle all primitives to approved system. |
| `applications/web/src/app/(dashboard)/create/CreateStudioClient.tsx` | Split into create hub and specialized studios. |
| `applications/web/src/app/(dashboard)/assets/page.tsx` | Build visual library plus details drawer and bulk actions. |
| `applications/web/src/app/(dashboard)/dashboard/page.tsx` | Build lifecycle-aware dashboard and remove state demo. |
| `applications/web/src/app/(dashboard)/billing/page.tsx` | Implement plan, forecast, usage, top-up, methods, invoices and ledger. |
| `applications/web/src/app/(admin)/admin/page.tsx` | Build complete operational overview and priority rail. |

## New component directories

- `applications/web/src/components/shells/`
- `applications/web/src/components/marketing/`
- `applications/web/src/components/customer/`
- `applications/web/src/components/admin/`
- `applications/web/src/components/media/`
- `applications/web/src/components/billing/`
- `applications/web/src/components/conversion/`
- `applications/web/src/content/`

## New test directories

- `tests/e2e/public/`
- `tests/e2e/auth/`
- `tests/e2e/customer/`
- `tests/e2e/admin/`
- `tests/visual/`
- `tests/accessibility/`

---

# 6. Definition of done for every page

A page is not complete until all of the following are true:

- Matches the approved information hierarchy and visual system.
- Uses shared components and semantic tokens.
- Uses real backend data or an explicitly approved mock-provider output.
- Supports loading, empty, error, permission and success states where applicable.
- Works at 360px, 768px, 1024px and 1440px.
- Is keyboard accessible.
- Has no critical automated accessibility violations.
- Uses tabular numerics for credits, money, duration and counts.
- Has analytics IDs for important actions.
- Does not expose secrets or private content in analytics/logs.
- Has unit/component tests for complex interaction.
- Has E2E coverage for business-critical flow.
- Has visual regression baseline.
- Has correct metadata for public pages.
- Has no dead button, fake action or placeholder navigation.
- Has product-approved copy.
- Has design review and engineering review sign-off.
