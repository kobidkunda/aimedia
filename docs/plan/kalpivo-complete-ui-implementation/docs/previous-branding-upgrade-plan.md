# Kalpivo Design and Branding Upgrade — Code Audit and Implementation Plan

**Repository audited:** `aimedia-codex-iss-ui-ux-upgrade`  
**Target design source:** Updated `Design.md` for Kalpivo  
**Target brand line:** **Every model. Every creative. One platform.**  
**Plan type:** Existing-code migration, not a greenfield rewrite

---

## 1. Executive decision

The application should **not** be rebranded by globally replacing purple with blue and replacing `ISS` with `Kalpivo`.

The repository currently contains a strong functional foundation—Next.js 15, React 19, a shared `@iss/ui` package, route-group shells, billing, projects, jobs, providers, generation workers and a broad route inventory—but the visual implementation is split between old and new systems. A direct reskin would preserve those inconsistencies and make the new brand look unreliable.

The recommended migration is:

1. Freeze current behavior with screenshots and smoke tests.
2. install the approved Kalpivo brand assets and brand configuration.
3. replace the token and typography foundations.
4. consolidate component and CSS systems.
5. migrate global shells and metadata.
6. rebuild public pages that currently communicate the wrong product.
7. restyle authentication, customer and admin surfaces.
8. refactor the large creation tools so the Kalpivo studio system can be applied consistently.
9. complete visual, accessibility and responsive QA.
10. release progressively behind a visual feature flag.

This order prevents branding work from being repeatedly redone while lower-level components are still changing.

---

## 2. Repository audit snapshot

### 2.1 Current frontend scale

- Approximately **20,065 lines** across the web application and shared UI source.
- **96 page routes** currently exist.
- `applications/web/src/app/styles.css` is approximately **1,899 lines**.
- `packages/ui/src/styles/components.css` is approximately **805 lines**.
- `packages/ui/src/styles/tokens.css` is approximately **268 lines**.
- The four largest creation components are between roughly **800 and 1,050 lines each**.

### 2.2 What is already structurally useful

The following foundations should be retained and upgraded rather than rewritten:

- Next.js App Router route groups for public, authentication, customer and admin surfaces.
- `packages/ui` as the shared primitive package.
- `PublicShell`, `AuthShell`, `CustomerShell`, `AdminShell` and `EditorShell` as intended shell boundaries.
- Current API, database, billing, credit, job, provider and worker behavior.
- Current customer route hierarchy under `/app`.
- Current admin information architecture.
- Current Playwright and Axe test setup.
- Existing task-first creation routes for images, videos, product advertisements, voiceovers, watermark workflows, clip joining and long-video direction.

### 2.3 Critical audit findings

#### A. The repository design specification is still the old brand

The repository root `DESIGN.md` still begins with `AI Media Platform Design System`. The updated Kalpivo `Design.md` exists separately and has not been made the repository source of truth.

**Required outcome:** replace the repository `DESIGN.md` with the approved Kalpivo document and make all implementation documentation reference that single file.

#### B. Three visual systems overlap

The current frontend combines:

1. tokens and primitives in `packages/ui`;
2. a second root token block and large page stylesheet in `applications/web/src/app/styles.css`;
3. a legacy local component system in `applications/web/src/components/ui.tsx`, still used by the old marketing renderer.

This creates duplicate button, badge, card, typography, shell and brand behavior.

**Required outcome:** `packages/ui` owns tokens and generic primitives; application styles own only shell and page composition; the legacy local `ui.tsx` system is removed.

#### C. Public pages communicate the wrong product

Nine public routes are only six-line wrappers around `MarketingRenderer`. That renderer and its configuration describe **Lunexa**, recurring revenue, MRR, churn and subscription operations rather than AI model APIs and creative generation.

Affected files include:

- `applications/web/src/components/marketing-renderer.tsx`
- `applications/web/src/data/marketing-configs.ts`
- `applications/web/src/components/marketing-shell.tsx`
- public routes such as `/features`, `/pricing`, `/solutions`, `/customers`, `/integrations`, `/resources`, `/blog`, `/about` and `/contact`

**Required outcome:** delete the generic revenue-operations renderer and build purpose-specific Kalpivo public pages.

#### D. Public shell ownership is inconsistent

- `/` manually uses `PublicShell`.
- generic public pages use the older `MarketingShell`.
- `(public)/layout.tsx` currently renders an authentication-style `auth-shell` with an ISS Platform lockup.

This means the public site has three incompatible navigation/footer patterns.

**Required outcome:** one `PublicShell` wraps every public route, including the homepage.

#### E. The visible brand is still ISS

The web source contains approximately **199 user-visible or code-adjacent `ISS` references** and around **10 `Lunexa` references**. Examples include:

- root metadata;
- navigation accessibility labels;
- footer copyright;
- authentication titles and messages;
- workspace names;
- homepage copy and case studies;
- admin page metadata;
- example emails and test users;
- invoice prefix and company defaults.

**Required outcome:** separate user-visible brand migration from internal technical identifiers.

#### F. The current logo component is not the selected Kalpivo logo

`BrandMark.tsx` renders a rotated diamond/glyph and defaults to `ISS`. The selected Kalpivo identity requires:

- navy wordmark;
- four-point spectrum spark after the wordmark;
- K-plus-spark app mark;
- reversed and monochrome variants;
- controlled clear space and minimum sizes.

**Required outcome:** use approved vector assets and a new logo API; do not imitate the wordmark by typing `Kalpivo` in a normal font.

#### G. The color foundation is duplicated and outdated

The current foundation uses indigo `#533afd`, old deep navy values, ruby, cyan and cream. `styles.css` redefines many variables that also exist in `tokens.css`.

The target system requires:

- Kalpivo Navy `#0B1B4D`;
- Ocean Blue `#2D7FF9` as the application primary;
- Violet `#7B4DFF`;
- Magenta `#FF2D8E`;
- Coral `#FF6A5C`;
- Orange `#FF9D2E`;
- Sunshine `#FFC93A`;
- controlled Kalpivo Spectrum gradients;
- new light, warm, violet and dark surfaces.

**Required outcome:** replace the semantic foundation in one place and provide temporary aliases only during migration.

#### H. Typography does not match Kalpivo

The application currently loads Inter only and uses many weight-300 editorial headings. It also loads Inter twice: once through `next/font` and once through a Google Fonts CSS `@import`.

The target system requires:

- Satoshi 500/600/700 for display and branded hierarchy when licensed;
- Manrope as the approved fallback when Satoshi assets are unavailable;
- Inter 400/500/600 for body, forms and operations;
- JetBrains Mono for APIs, IDs, payloads and logs;
- bold, confident marketing display typography instead of the current thin editorial system.

**Required outcome:** one font-loading strategy, no remote CSS import, and tokenized type utilities.

#### I. Large creation surfaces contain styling that is not actually compiled

`ImageStudio.tsx`, `VoiceoverStudio.tsx`, `ProductAdBuilder.tsx`, `WatermarkWorkflow.tsx` and the video page contain many Tailwind-style utility classes such as `flex`, `w-full`, `text-xs`, `bg-slate-900`, arbitrary color classes and spacing utilities. Tailwind is not installed or configured, and those utilities are not defined in the CSS.

The same files also contain extensive inline styling and hard-coded colors.

**Required outcome:** do not add Tailwind as an accidental patch. Replace these utilities with semantic studio classes or deliberately adopt a utility system in a separate architectural decision. The safer current-plan choice is semantic CSS.

#### J. CSS integrity issues already exist

Static analysis found CSS variable references that are not defined in the active token system, including variants of:

- `--color-bg-fg-muted`
- `--color-bg-soft`
- `--color-good-fg`
- `--color-hairline`
- `--color-warn-fg`

`--font-inter` is supplied by `next/font`, but should remain documented as an external runtime variable.

**Required outcome:** zero undefined design variables after the token migration.

#### K. Visual testing is too narrow

Current visual/Axe coverage includes only homepage, login, onboarding and checkout. The color-contrast Axe rule is disabled. Screenshots are records rather than approved visual regression assertions.

**Required outcome:** expand route coverage, enable actual screenshot comparison and re-enable contrast validation before release.

---

## 3. Migration boundaries

### 3.1 In scope

- Visible Kalpivo naming and copy.
- Logo, favicon, application icon and social-preview assets.
- Color, gradient, typography, icon, shape, elevation and motion systems.
- Shared UI primitives.
- Public, auth, customer, editor and admin shells.
- Page-level visual composition and responsive behavior.
- Public page product positioning.
- User-visible invoice/company branding configuration.
- Accessibility and visual regression coverage.

### 3.2 Explicitly out of scope for this migration

Do **not** rename the following in the same release unless there is an operational reason:

- internal npm package scope `@iss/*`;
- database names and existing schemas;
- current S3/MinIO bucket names;
- queue names;
- internal cookie names;
- internal temporary-directory prefixes;
- existing object keys;
- migration history;
- historical invoice numbers.

Those identifiers are not visible brand surfaces and changing them creates unnecessary deployment and data-migration risk. A later technical-namespace migration can rename them separately.

### 3.3 Legal versus product brand

Do not hard-code `Kalpivo` as the legal company name everywhere. Add explicit configuration for:

- `PRODUCT_BRAND_NAME=Kalpivo`
- `PRODUCT_TAGLINE=Every model. Every creative. One platform.`
- `LEGAL_COMPANY_NAME=...`
- `SUPPORT_EMAIL=...`
- `BILLING_EMAIL=...`
- `INVOICE_PREFIX=...`
- `PUBLIC_APP_URL=...`

The invoice prefix must be changed only after finance confirms numbering continuity and tax requirements.

---

## 4. Target frontend architecture

### 4.1 Ownership model

```text
DESIGN.md
  ↓
packages/ui/src/styles/tokens.css
  ↓
packages/ui generic components
  ↓
applications/web shell styles
  ↓
applications/web page and feature styles
  ↓
route compositions
```

Rules:

- `tokens.css` is the only source of raw brand colors, type families, radius, spacing, motion and elevation values.
- shared controls use semantic tokens, never raw hex values.
- page CSS may compose gradients and layouts but should not redefine core brand colors.
- React component inline styles are allowed only for truly dynamic values such as chart width, drag coordinates or media aspect ratio.
- no page creates a one-off primary button, input, badge or card when a shared primitive exists.

### 4.2 Recommended CSS organization

Keep CSS rather than introducing a new styling framework during the rebrand.

```text
packages/ui/src/styles/
  tokens.css
  base.css
  components.css

applications/web/src/styles/
  brand.css
  public-shell.css
  auth-shell.css
  customer-shell.css
  admin-shell.css
  editor-shell.css
  marketing.css
  customer-pages.css
  admin-pages.css
  studios.css
  utilities.css

applications/web/src/app/styles.css
  imports the application style files in controlled order
```

Use CSS cascade layers:

```css
@layer reset, tokens, base, components, shells, pages, utilities;
```

This makes override ownership explicit and prevents the current accidental cascade.

### 4.3 Brand component architecture

Recommended files:

```text
applications/web/public/brand/
  kalpivo-wordmark.svg
  kalpivo-wordmark-reversed.svg
  kalpivo-wordmark-mono.svg
  kalpivo-mark.svg
  kalpivo-mark-reversed.svg
  kalpivo-favicon.svg
  kalpivo-maskable-512.png
  kalpivo-og-1200x630.png

applications/web/src/components/brand/
  KalpivoLogo.tsx
  KalpivoMark.tsx
  KalpivoSpark.tsx
  CategoryIcon.tsx
  BrandGradientRule.tsx
  index.ts
```

`KalpivoLogo` API:

```ts
type KalpivoLogoVariant = 'primary' | 'reversed' | 'mono-dark' | 'mono-light';
type KalpivoLogoLockup = 'wordmark' | 'horizontal-tagline' | 'stacked-tagline';
type KalpivoLogoSize = 'sm' | 'md' | 'lg' | 'hero';
```

The implementation should render approved SVG assets, not a typed wordmark.

---

## 5. Phased implementation plan

## Phase 0 — Baseline, governance and safety

### Goal

Create a stable reference before any visual change.

### Files and tasks

1. Replace repository `DESIGN.md` with the approved Kalpivo document.
2. Add `docs/branding/kalpivo-brand-migration.md` containing asset provenance, legal approval and naming rules.
3. Update `README.md`, `AGENTS.md`, `CLAUDE.md` and existing UI/UX plan references to point to `DESIGN.md`.
4. Add a migration branch and visual feature flag, for example:
   - `NEXT_PUBLIC_BRAND_THEME=kalpivo`
   - or a server-side feature flag that applies `data-brand="kalpivo"` at `<html>`.
5. Capture current screenshots before touching CSS:
   - 360×800
   - 768×1024
   - 1280×800
   - 1440×900
6. Capture at minimum:
   - `/`
   - `/features`
   - `/pricing`
   - `/login`
   - `/signup`
   - `/checkout`
   - `/app`
   - `/app/create`
   - `/app/create/image`
   - `/app/create/video`
   - `/app/create/product-ad`
   - `/app/projects`
   - `/app/billing`
   - `/admin`
   - `/admin/users`
   - `/admin/models`
   - `/admin/providers`
   - `/admin/jobs`
   - `/app/editor/[fixture]`
7. Add smoke tests that verify current API actions and navigation before UI restructuring.
8. Generate an inventory of every raw hex, inline style, `ISS`, `Lunexa`, `iss.media` and old title string.

### Acceptance criteria

- The repository has one approved design source.
- All priority routes have baseline screenshots.
- Functional smoke tests pass before migration starts.
- Brand migration can be enabled or disabled without a data migration.

---

## Phase 1 — Finalize and install brand assets

### Goal

Create a production-safe Kalpivo asset package before changing shells.

### Tasks

1. Convert the selected logo into clean vector masters.
2. Validate optical alignment of the wordmark and spark at 16, 24, 32, 112 and 240px widths.
3. Export primary, reversed and monochrome variants.
4. Export K-plus-spark app mark and maskable icon.
5. Produce favicon sizes and web manifest assets.
6. Produce Open Graph and social share template assets.
7. Add a clear-space test frame and minimum-size reference to `/app/design-system`.
8. Implement `KalpivoLogo`, `KalpivoMark` and `KalpivoSpark` components.
9. Preserve the old `BrandMark` export temporarily as an adapter:

```tsx
export { KalpivoLogo as BrandMark };
```

10. Remove the adapter after every import has migrated.

### Important constraint

Do not approximate the wordmark with Satoshi or Manrope. The approved vector wordmark is a brand asset, while those fonts are for UI and headings.

### Acceptance criteria

- Logos remain crisp at all required sizes.
- Primary and reversed variants pass contrast checks.
- App icon remains recognizable at 16 and 32px.
- No hard-coded gradient IDs collide when multiple logo components render on one page.
- All logo variants have accessible names and decorative variants can be hidden from assistive technology.

---

## Phase 2 — Replace the token and typography foundation

### Primary files

- `packages/ui/src/styles/tokens.css`
- `packages/ui/src/styles/components.css`
- `applications/web/src/app/layout.tsx`
- `applications/web/src/app/styles.css`

### Token migration

Replace old token values with the semantic Kalpivo system:

```css
--color-brand-navy: #0B1B4D;
--color-primary: #2D7FF9;
--color-primary-hover: #176BE6;
--color-primary-press: #0E55BF;
--color-primary-soft: #EAF3FF;
--color-violet: #7B4DFF;
--color-violet-soft: #F0EBFF;
--color-magenta: #FF2D8E;
--color-coral: #FF6A5C;
--color-orange: #FF9D2E;
--color-sunshine: #FFC93A;
--color-canvas: #FFFFFF;
--color-canvas-soft: #F7F9FF;
--color-canvas-violet: #F7F4FF;
--color-canvas-warm: #FFF7EF;
--color-canvas-dark: #07142E;
--color-panel-dark: #0D1B3D;
--color-panel-dark-raised: #13244A;
--color-hairline: #E3E8F2;
--color-hairline-strong: #CAD4E5;
--color-ink: #0B1B4D;
--color-ink-secondary: #26365F;
--color-ink-muted: #64708A;
--color-ink-muted-2: #7B8499;
--gradient-kalpivo: linear-gradient(90deg, #2D7FF9 0%, #7B4DFF 24%, #FF2D8E 49%, #FF6A5C 67%, #FF9D2E 84%, #FFC93A 100%);
--gradient-kalpivo-cool: linear-gradient(135deg, #2D7FF9 0%, #7B4DFF 54%, #FF2D8E 100%);
--gradient-kalpivo-warm: linear-gradient(135deg, #FF2D8E 0%, #FF6A5C 42%, #FF9D2E 72%, #FFC93A 100%);
```

### Compatibility aliases

Temporarily map old variables to new semantic values:

```css
--primary: var(--color-primary);
--primary-deep: var(--color-primary-hover);
--primary-press: var(--color-primary-press);
--primary-soft: var(--color-violet);
--primary-subdued: var(--color-primary-soft);
--brand-dark: var(--color-brand-navy);
--canvas-cream: var(--color-canvas-warm);
```

Compatibility aliases must be marked deprecated and removed at the end of the migration.

### Typography implementation

1. Remove the Google Fonts `@import` from `styles.css`.
2. Continue loading Inter through `next/font`.
3. If licensed Satoshi files are supplied, load them with `next/font/local` and map to `--font-display`.
4. Until then, load Manrope with `next/font/google` as the approved display fallback.
5. Load JetBrains Mono with `next/font/google` for API and operational code surfaces.
6. Update `<html>` class variables for all three families.
7. Replace weight-300 display utilities with the new 600/700 hierarchy.
8. Add the precise type tokens from `DESIGN.md`.
9. Add `.ui-code`, `.ui-display-xxl`, `.ui-body-tabular` and micro-label utilities.
10. Verify Devanagari or other language support before enabling non-Latin UI; do not assume the Latin font files cover every locale.

### Token lint rules

Add a script that fails when:

- raw legacy colors appear outside the compatibility block;
- a CSS custom property is used but not defined;
- page source adds a new raw brand hex;
- `font-weight: 300` is introduced in branded display styles;
- `@import` loads an external font stylesheet.

### Acceptance criteria

- Zero undefined design variables.
- One core token definition source.
- No duplicate font download.
- All text uses the correct display/UI/mono family.
- Current pages still function under compatibility aliases.
- Semantic status colors remain independent from spectrum colors.

---

## Phase 3 — Upgrade shared UI primitives

### Primary files

- `packages/ui/src/components/*`
- `packages/ui/src/styles/components.css`
- `packages/ui/src/index.ts`
- `/app/design-system`

### 3.1 Buttons

Current `primary` is used for both public marketing and application actions. Split it into explicit semantics:

```ts
type ButtonVariant =
  | 'marketing-primary'
  | 'application-primary'
  | 'secondary'
  | 'ghost'
  | 'quiet'
  | 'danger'
  | 'inverse';
```

Rules:

- `marketing-primary` uses the Kalpivo Spectrum and pill geometry.
- `application-primary` uses solid Ocean Blue and 8–10px radius in dense tools.
- only one marketing-primary button may appear per marketing band.
- disabled gradient buttons use a neutral fill, not a faded rainbow.
- loading state must preserve button width.
- gradient CTA focus ring must use white separation and blue outer ring.
- validate text contrast over the full gradient; use a navy arrow capsule or safe overlay where the yellow stop sits below the icon.

### 3.2 Cards

Add named variants matching `DESIGN.md`:

- `feature-light`
- `pricing`
- `pricing-featured`
- `warm-band`
- `dashboard`
- `job`
- `dark-panel`

Avoid embedding cards inside cards unless the inner element is independently actionable.

### 3.3 Badges and status

Separate brand/category badges from semantic status pills.

- category tones: API, image, video, ads, voice, brand;
- semantic tones: success, warning, error, processing, neutral;
- every status includes a readable label and optional icon;
- color is never the only carrier.

### 3.4 Form controls

Upgrade `Field`, `Input`, `Textarea` and `Select` to automatically wire:

- `aria-describedby` to hint and error IDs;
- required state;
- error icon;
- success state where useful;
- disabled state;
- 40px desktop and 44px touch height;
- prefix, suffix and action slots;
- character count and cost-preview slots for prompts.

### 3.5 Missing brand primitives

Add:

- `CategoryIcon`
- `KalpivoSpark`
- `BrandGradientRule`
- `PromptField`
- `CostPreview`
- `JobProgress`
- `CreditDisplay`
- `ModelBadge`
- `MediaThumbnail`
- `PageHeader`
- `PageState`
- `SensitiveActionDialog`

### 3.6 Component gallery

Expand `/app/design-system` to display:

- all logo variants;
- full color and surface system;
- type hierarchy;
- marketing and application buttons;
- form states;
- status states;
- category icons;
- cards;
- tables;
- dialogs/drawers;
- light and dark surfaces;
- mobile touch targets;
- reduced motion behavior.

Remove inline styles and undefined variables from the current gallery.

### Acceptance criteria

- Every primitive passes keyboard and focus tests.
- Every primitive has a light and relevant dark-surface test.
- Application pages no longer need one-off button/card/form styling.
- The gallery is the visual QA reference for the migration.

---

## Phase 4 — Remove legacy CSS and uncompiled utility debt

### Goal

Make the visual system predictable before page-level redesign.

### Tasks

1. Split the 1,899-line `styles.css` by ownership.
2. Delete the duplicate top-level token block after consumers use `tokens.css`.
3. Remove legacy classes for:
   - `.brand`, `.brandMark`, `.brandWord`;
   - `.button`, `.buttonPrimary`, `.buttonSecondary`;
   - old dashboard shell classes no longer in use;
   - old marketing renderer classes;
   - obsolete Lunexa mockup classes.
4. Replace relative imports from `./ui` in `marketing-shell.tsx` and `marketing-renderer.tsx`, then delete `components/ui.tsx` with those legacy files.
5. Remove Tailwind-like utilities from:
   - `ImageStudio.tsx`
   - `VoiceoverStudio.tsx`
   - `ProductAdBuilder.tsx`
   - `WatermarkWorkflow.tsx`
   - `app/create/video/page.tsx`
6. Replace them with semantic BEM-like classes under `studios.css`.
7. Move hard-coded colors to tokens.
8. Keep inline styles only for dynamic values.
9. Add a CI grep/lint rule that detects unsupported utility classes.

### Acceptance criteria

- No unresolved Tailwind-like class remains unless a real utility framework has been deliberately configured.
- No user-facing component depends on legacy `.button*`, `.brand*` or Lunexa CSS.
- Raw brand colors exist only in tokens and approved gradient/asset files.
- CSS build order is deterministic.

---

## Phase 5 — Migrate global shells and navigation

## 5.1 Root layout and metadata

Update `applications/web/src/app/layout.tsx`:

- product title: `Kalpivo`;
- title template: `%s · Kalpivo`;
- description based on AI model APIs, product images, videos and ad generation;
- metadata base from environment;
- icons and manifest;
- Open Graph and Twitter assets;
- theme colors for light and dark surfaces;
- new font variables.

Add:

- `app/manifest.ts`
- `app/sitemap.ts`
- `app/robots.ts`
- centralized `lib/metadata.ts` helpers.

## 5.2 Public shell

1. Move the homepage into the `(public)` route group or otherwise make the public layout own `/`.
2. Replace `(public)/layout.tsx` with `PublicShell`.
3. Delete `MarketingShell` after all public routes migrate.
4. Update public navigation to match Kalpivo architecture:
   - Products
   - Solutions
   - Models
   - Templates
   - Tools
   - Resources
   - Pricing
5. Update footer groups and legal links.
6. Add the brand tagline near the footer wordmark.
7. Use a spectrum rule as a restrained signature, not as every divider.
8. Ensure mobile navigation traps focus, closes on Escape and restores focus to the trigger.

## 5.3 Authentication shell

- replace old logo and copy;
- use restricted cool-spectrum lighting;
- update heading to Kalpivo positioning;
- retain calm, low-distraction layout;
- use real trust claims only—do not display SOC 2, uptime or GDPR claims unless verified.

## 5.4 Customer shell

- replace wordmark;
- use solid Ocean Blue for Create;
- use category color only for relevant module orientation;
- selected navigation uses soft blue/violet surface with navy text;
- add working collapse behavior rather than a decorative collapse button;
- make command menu trigger functional;
- replace placeholder initials and workspace names with live data;
- update `WorkspaceSwitcher` from `ISS Studio` to configured workspace branding.

## 5.5 Admin shell

- use Kalpivo mark plus `Admin` product label;
- keep decoration minimal;
- use semantic environment labels;
- correct the placeholder folder icon;
- make search and command menu functional or remove false affordances;
- ensure production status is not hard-coded when environment data is available.

## 5.6 Editor shell

- use Dark Canvas `#07142E` and Dark Panel `#0D1B3D`;
- Ocean Blue focus and selected controls;
- Magenta for video/media timeline accents only;
- use the mark rather than a large wordmark to preserve canvas area;
- keep spectrum limited to generation/export moments.

### Acceptance criteria

- Exactly one shell per surface family.
- Every shell uses approved logo assets.
- No public route displays authentication-shell styling.
- Navigation works with keyboard and mobile screen readers.
- No verified-trust claim is shown without data/legal approval.

---

## Phase 6 — Rebuild the public website around Kalpivo

### Critical decision

Do not translate Lunexa copy into Kalpivo. Delete the generic renderer and build route-specific compositions because the current content hierarchy is for a different product.

### 6.1 Homepage `/`

Update existing homepage components and copy:

- hero: AI models to complete commercial creative output;
- primary CTA uses spectrum marketing button;
- product visual shows model selection → product image → scenes → ad/export;
- brand line appears once, not repeatedly;
- update proof, case studies and cost comparisons to real or explicitly illustrative data;
- replace all ISS references;
- category icons follow API/image/video/ads mapping;
- keep one dominant CTA per band.

### 6.2 Purpose-specific public routes

Build unique pages for:

- `/features`
- `/product-ads`
- `/solutions`
- `/solutions/[slug]`
- `/models`
- `/templates`
- `/tools`
- `/tools/[slug]`
- `/pricing`
- `/customers`
- `/customers/[slug]`
- `/enterprise`
- `/integrations`
- `/resources`
- `/resources/[slug]`
- `/blog`
- `/blog/[slug]`
- `/trust`
- `/status`
- `/about`
- `/contact`

The current route inventory lacks several of these public pages. Add them only when content and data ownership are defined; do not publish empty SEO shells.

### 6.3 Public component strategy

Retain and restyle useful current components:

- `GradientHero`
- `OutcomeSelector`
- `ProductWorkflowDemo`
- `ModelComparison`
- `CostComparison`
- `TemplateCarousel`
- `PricingPreview`
- `CreditCalculator`
- `TrustPanel`
- `FinalConversionBand`

Rename `GradientHero` if needed to `KalpivoHero`, but keep the component outcome-focused.

### 6.4 SEO and structured content

For each route define:

- one search intent;
- unique H1;
- title and meta description;
- canonical URL;
- Open Graph visual;
- FAQ only when content is genuine;
- product/software/application schema where appropriate;
- internal links to exact workflows;
- no model/provider trademark misuse in titles.

### Acceptance criteria

- No public page contains Lunexa, recurring-revenue or unrelated MRR content.
- Every public route has a unique purpose and metadata.
- Primary CTA opens the relevant Kalpivo workflow.
- Mobile hero and product previews are art-directed, not scaled-down desktop compositions.
- Marketing gradients remain restrained and recognizable.

---

## Phase 7 — Authentication, checkout and purchase rebrand

### Files

- `(auth)/login/*`
- `(auth)/signup/*`
- `(auth)/forgot-password/*`
- `(auth)/reset-password/*`
- `(auth)/verification/*`
- `(auth)/two-factor/*`
- `(auth)/invite/*`
- `(auth)/onboarding/*`
- `(auth)/checkout/*`
- `(auth)/purchase/success/*`
- `(auth)/account-restricted/*`

### Tasks

1. Replace visible ISS strings and metadata.
2. Use `KalpivoLogo` consistently.
3. Update error text such as “Unable to reach ISS” to neutral, useful copy.
4. Preserve route/draft context through authentication.
5. Use Ocean Blue application buttons rather than a spectrum CTA on every auth form.
6. Reserve the spectrum for onboarding completion or purchase success.
7. Replace unverified trust badges with approved trust content.
8. Update checkout plan names and product descriptors.
9. Ensure tax, legal entity, renewal and cancellation text uses configuration rather than brand constants.
10. Add logo and company details to generated invoice previews only after finance approval.

### Acceptance criteria

- Authentication remains calm and focused.
- All form states have persistent labels and accessible errors.
- Draft project state survives login/signup.
- Checkout has no hidden fees or ambiguous renewals.
- Purchase success returns the user to the exact project/workflow.

---

## Phase 8 — Customer workspace visual migration

### Priority order

1. `/app`
2. `/app/create`
3. `/app/projects` and detail
4. `/app/assets`
5. `/app/jobs`
6. `/app/billing`
7. `/app/brand`, products, characters and voices
8. analytics, team, notifications, settings and help

### Tasks

- update page titles to Satoshi 600;
- replace generic indigo selection with Ocean Blue and Violet where appropriate;
- use category icons consistently;
- replace decorative gradients with clean surfaces;
- use spectrum only for progress sequences, completion and premium creation;
- ensure all numeric values use tabular figures;
- standardize page headers, filters, empty states and cards through shared primitives;
- make fake controls functional or remove them;
- replace placeholder brand examples with Kalpivo terminology;
- preserve current server data loading and API contracts.

### Dashboard-specific changes

- change “New campaign” to the user’s most relevant action when lifecycle data supports it;
- use creation spark only for AI-assisted/completion actions;
- display credit forecast and job state clearly;
- do not present storage implementation details such as “MinIO-backed buckets” to ordinary users;
- use user timezone for greeting rather than server UTC.

### Acceptance criteria

- all customer pages share one page-header and card language;
- category color helps orientation but never replaces labels;
- no decorative gradient reduces operational scan speed;
- empty/loading/error/insufficient-credit states match the design specification;
- customer workflows remain functional throughout migration.

---

## Phase 9 — Refactor and brand the creation studios

### Why this is a separate phase

The largest creation components contain mixed inline CSS, unsupported utility classes and repeated control patterns. Applying the new brand directly would produce inconsistent tools and expensive future maintenance.

### 9.1 Image Studio

Split `ImageStudio.tsx` into:

```text
creation/image/
  ImageStudio.tsx
  ImageStudioHeader.tsx
  ImageConfigurationPanel.tsx
  ImagePromptField.tsx
  ReferenceImagePicker.tsx
  ModelSelector.tsx
  ImageResultCanvas.tsx
  ImageGenerationHistory.tsx
  ImageCostPreview.tsx
  useImageGeneration.ts
```

Apply:

- Ocean Blue primary generate action;
- Violet image-category accents;
- deep navy result canvas where useful;
- spectrum progress line during active generation;
- mono font for model IDs and seeds;
- consistent error/refund/cost messaging.

### 9.2 Video Studio

Move the 380-line route client into a feature component and split configuration, canvas and history.

Apply:

- Magenta video-category accent;
- Ocean Blue primary action;
- dark preview surface;
- clear queued/rendering/failed/succeeded states;
- duration, resolution and credit values in tabular typography.

### 9.3 Product Ad Builder

Split the large component by workflow step:

```text
Product → Campaign → Concept → Storyboard → Generate → Edit → Export
```

Each step gets a focused component and semantic styling. Use Orange for campaign orientation, but keep main actions Ocean Blue. Use the complete spectrum only to visualize the connected sequence.

### 9.4 Voiceover Studio

Use Coral as the category accent, not as status color. Add waveform components, audio preview, language/accent controls and cost preview using shared primitives.

### 9.5 Watermark workflow

Keep the experience focused and trust-led. Use neutral/blue treatment; do not use spectrum decoration around ownership, failure or compliance messaging.

### 9.6 Editor and director

- dark navy base;
- consistent panel elevations;
- category accents on timeline clips;
- clear focus states;
- no large glows;
- preserve canvas space;
- mobile uses full-screen preview and bottom tools rather than shrinking desktop rails.

### Acceptance criteria

- unsupported utility classes are zero.
- large components are decomposed into testable units.
- all studios share prompt, model, cost, progress and history primitives.
- provider/API behavior is unchanged.
- failure states explicitly state credit settlement.
- every create action shows estimated cost before submission.

---

## Phase 10 — Admin application migration

### Current state

The admin shell and several data-rich pages are useful, but many routes are 19-line `AdminPage` stubs that fetch data and then render only “No data yet.” Branding alone will not satisfy the design specification for those pages.

### Priority 1: operational pages

- `/admin`
- `/admin/live`
- `/admin/users`
- `/admin/jobs`
- `/admin/providers`
- `/admin/models`
- `/admin/queues`
- `/admin/workers`
- `/admin/routing`
- `/admin/moderation`
- `/admin/audit-log`

### Priority 2: business and trust

- plans, pricing, credits, subscriptions, payments, invoices, refunds and reconciliation;
- support, abuse, appeals, security, compliance and incidents.

### Priority 3: content and growth

- projects, media, storage, templates, CMS, SEO, promotions, referrals, affiliates and notifications.

### Design rules

- no decorative spectrum backgrounds in dense admin views;
- Ocean Blue for links and primary actions;
- semantic colors for operational state;
- navy headings;
- mono font for IDs, request payloads, logs and provider identifiers;
- explicit audit context for sensitive actions;
- environment label always visible;
- tables use sticky headers, keyboard navigation and responsive alternatives;
- dangerous actions require reason, effect and confirmation.

### Acceptance criteria

- priority admin pages show real operational data or a truthful contextual empty state.
- no generic “Nothing to display” where a page-specific next action exists.
- sensitive actions are audited.
- branding does not reduce information density or clarity.

---

## Phase 11 — User-visible brand configuration outside UI

### Files likely affected

- `packages/config/src/index.ts`
- `packages/invoices/src/index.ts`
- billing invoice API routes
- email templates or email-generating services
- test fixtures and example addresses
- environment examples

### Tasks

1. Add product-brand and legal-entity configuration separately.
2. Replace default `ISS Media Pvt Ltd` only after legal confirmation.
3. Replace `billing@iss.media` with configured billing email.
4. Replace visible invoice logo/company details.
5. Decide invoice prefix transition policy:
   - preserve historical `ISS-*` invoices;
   - use a new prefix only for new invoices after an approved effective date;
   - never regenerate old invoice numbers.
6. Update user-visible example domains.
7. Keep internal bucket/database/package names unchanged.
8. Update support and transactional-email sender names.
9. Update PDF invoice typography and colors with print-safe monochrome fallback.

### Acceptance criteria

- legal and product brand are not conflated.
- historical financial records remain immutable.
- all outward-facing emails and invoices use approved branding.
- no infrastructure rename is required for the release.

---

## Phase 12 — Testing, accessibility and visual quality gates

### 12.1 Component tests

For each primitive test:

- keyboard activation;
- focus visibility;
- disabled and loading state;
- aria label/description wiring;
- light/dark rendering;
- touch target dimensions;
- reduced motion.

### 12.2 Visual regression

Replace screenshot records with approved `toHaveScreenshot` baselines. Cover:

**Public**
- homepage
- product ads
- features
- models
- pricing
- contact

**Auth**
- login
- signup
- onboarding
- checkout
- purchase success

**Customer**
- dashboard new user
- dashboard returning user
- create hub
- image studio empty/processing/result/error
- video studio empty/processing/result/error
- product ad workflow major steps
- projects empty/populated
- billing

**Admin**
- overview
- users
- models
- providers
- jobs
- moderation

**Editor**
- desktop editor
- mobile preview/tool tray

Viewports:

- 360×800
- 390×844
- 768×1024
- 1024×768
- 1440×900

### 12.3 Accessibility

- re-enable Axe color-contrast validation;
- validate focus order in mobile navigation and dialogs;
- ensure gradient CTAs pass contrast in their real rendered state;
- ensure charts include text summaries;
- ensure status is not color-only;
- test 200% zoom;
- test keyboard alternatives for drag/drop;
- test reduced motion;
- ensure logo alt text is not duplicated when adjacent text already names the brand.

### 12.4 Performance

- optimize SVG and image assets;
- use `next/image` for raster brand/media assets;
- preload only essential font weights;
- avoid loading all display fonts in admin if not needed;
- prevent animated mesh from causing continuous high GPU usage;
- lazy-load below-the-fold marketing visuals;
- measure LCP, CLS and interaction latency before and after.

### 12.5 Automated migration guards

CI should fail when:

- `Lunexa` appears in production source;
- a new user-visible `ISS` string appears outside an allowlist;
- old color values appear outside compatibility/migration files;
- unsupported utility classes are introduced;
- undefined CSS variables exist;
- visual baselines change without review;
- contrast or keyboard checks fail.

---

## Phase 13 — Release strategy

### Recommended release sequence

1. **Foundation release:** tokens, fonts, logo components and component gallery behind a feature flag.
2. **Shell release:** root metadata, public/auth/customer/admin/editor shells.
3. **Public release:** homepage and highest-intent public pages.
4. **Customer release:** dashboard, create hub, projects, assets and billing.
5. **Studio release:** image, video, product ads, voice, watermark and editor.
6. **Admin release:** priority operational pages, then remaining admin groups.
7. **Brand-output release:** emails, invoices and external documents.
8. Remove compatibility aliases and old CSS only after production stabilization.

### Rollback design

- keep the old visual path available only during staged rollout;
- do not duplicate database or API behavior;
- feature flag should switch class/theme/shell composition, not data models;
- preserve old static assets until all cached pages expire;
- monitor auth conversion, generation submission, checkout completion and admin task success after each stage.

---

## 6. File-level action matrix

| File or area | Current problem | Planned action |
|---|---|---|
| `DESIGN.md` | Old AI Media identity | Replace with approved Kalpivo source of truth |
| `app/layout.tsx` | ISS metadata, Inter-only | Add Kalpivo metadata, font variables, icons, manifest |
| `packages/ui/styles/tokens.css` | Old indigo identity | Implement Kalpivo semantic tokens and temporary aliases |
| `packages/ui/styles/components.css` | One primary style for all contexts | Add marketing/application variants and new component states |
| `app/styles.css` | 1,899-line duplicate cascade | Split by ownership and remove duplicate tokens/legacy sections |
| `brand/BrandMark.tsx` | Old ISS geometric mark | Replace with approved SVG-based Kalpivo components |
| `(public)/layout.tsx` | Incorrect auth-style public wrapper | Replace with canonical `PublicShell` |
| `marketing-shell.tsx` | Legacy duplicate shell | Delete after public migration |
| `marketing-renderer.tsx` | Wrong Lunexa product | Delete and replace with route-specific sections |
| `marketing-configs.ts` | Revenue/MRR content | Replace with Kalpivo content models or delete |
| `components/ui.tsx` | Legacy local primitive set | Remove after two remaining imports migrate |
| `PublicShell.tsx` | ISS labels/footer | Rebrand and improve mobile dialog behavior |
| `AuthShell.tsx` | Old positioning/unverified trust | Rebrand; source trust claims from approved content |
| `CustomerShell.tsx` | Old mark; incomplete controls | Rebrand, functional collapse/command, category styling |
| `AdminShell.tsx` | Old mark, placeholder icon | Rebrand, correct icons, environment/search behavior |
| `WorkspaceSwitcher.tsx` | `ISS Studio` | Use live configured workspace/product label |
| `app/page.tsx` | ISS copy and old visual system | Make Kalpivo homepage and move under public shell ownership |
| public route pages | Generic six-line wrappers | Build unique route compositions |
| `ImageStudio.tsx` | 1,052 lines, utility/inline debt | Decompose and apply shared studio system |
| `VoiceoverStudio.tsx` | 811 lines, utility/inline debt | Decompose and apply Coral category system |
| `ProductAdBuilder.tsx` | 867 lines, 123 inline styles | Split by workflow step and use Orange category orientation |
| `WatermarkWorkflow.tsx` | 899 lines, 111 inline styles | Split workflow; neutral trust-led design |
| video page | Route owns large client UI | Move to feature component and semantic styling |
| `/app/design-system` | Incomplete and undefined vars | Turn into full Kalpivo component/brand gallery |
| admin stub routes | Fetch but render generic empty page | Add page-specific tables, filters, actions and states |
| `packages/config` | ISS company/email defaults | Separate product brand from legal configuration |
| invoice package/routes | ISS prefix | Create approved forward-only prefix transition |
| visual Playwright suite | Four pages, no comparisons, contrast disabled | Expand matrix, use screenshot assertions, enable contrast |

---

## 7. Recommended implementation order by pull request

### PR 1 — Governance and audit protection

- replace `DESIGN.md`;
- add screenshots and smoke tests;
- add brand-string/color audit scripts;
- no visual production change.

### PR 2 — Brand assets and configuration

- add vector assets;
- add `KalpivoLogo`, mark and spark;
- add brand/legal configuration;
- add manifest/OG assets.

### PR 3 — Tokens and fonts

- migrate token values;
- add Satoshi or Manrope fallback;
- add JetBrains Mono;
- remove external font CSS import;
- retain compatibility aliases.

### PR 4 — Shared components

- button variants;
- cards, badges, status, inputs;
- category icons and spark;
- expanded design-system gallery;
- component tests.

### PR 5 — CSS architecture cleanup

- split global stylesheet;
- remove duplicate token declarations;
- remove unsupported utility classes from one studio as proof;
- add lint guards.

### PR 6 — Shells and metadata

- public/auth/customer/admin/editor shells;
- global metadata and icons;
- workspace labels and navigation;
- no page redesign yet beyond shell compatibility.

### PR 7 — Public homepage and product pages

- homepage;
- product ads;
- features;
- models;
- pricing;
- remove Lunexa renderer and old marketing shell.

### PR 8 — Remaining public and auth pages

- solutions, templates, tools, customers, enterprise, integrations, resources, blog, trust and contact;
- login/signup/onboarding/checkout rebrand.

### PR 9 — Customer workspace

- dashboard, create hub, projects, assets, jobs, billing and settings;
- page primitive consolidation.

### PR 10–13 — Creation studio migrations

- image;
- video;
- product advertisement;
- voice/watermark/editor/director.

Each studio gets its own PR because these are the highest-risk and largest components.

### PR 14 — Admin operational pages

- overview, users, jobs, providers, models, queues, workers, routing, moderation and audit.

### PR 15 — Remaining admin and external outputs

- remaining admin pages;
- invoices, emails and external documents;
- final brand-string cleanup.

### PR 16 — Remove migration compatibility

- delete old variables;
- delete legacy CSS/components/assets;
- remove feature flag after stable production period;
- final visual baseline approval.

---

## 8. Definition of done

The Kalpivo upgrade is complete only when all of the following are true:

### Brand

- [ ] Every visible product surface says Kalpivo.
- [ ] No production page contains Lunexa.
- [ ] Remaining ISS strings are internal or explicitly allowlisted legacy financial identifiers.
- [ ] Every logo is rendered from an approved asset.
- [ ] App icon, favicon, manifest and social preview use Kalpivo branding.

### Design system

- [ ] Kalpivo Navy, Ocean Blue and the Spectrum are implemented as semantic tokens.
- [ ] Marketing and application primary actions are distinct.
- [ ] Satoshi or approved Manrope fallback is used for display hierarchy.
- [ ] Inter is used for operational UI.
- [ ] JetBrains Mono is used for API/log/ID surfaces.
- [ ] No undefined CSS variable exists.
- [ ] No legacy raw color remains outside an approved migration allowlist.

### Code quality

- [ ] Legacy `components/ui.tsx` is removed.
- [ ] Legacy marketing renderer and shell are removed.
- [ ] Global CSS is split by ownership.
- [ ] Unsupported Tailwind-like utilities are removed.
- [ ] Inline styling is limited to dynamic values.
- [ ] Large studios are decomposed into maintainable components.

### UX

- [ ] Public pages describe the actual Kalpivo product.
- [ ] Every major route has a clear primary goal.
- [ ] Estimated credits appear before generation.
- [ ] Failure states explain settlement/refund behavior.
- [ ] Mobile surfaces use intentional mobile composition.
- [ ] Admin sensitive actions require context and confirmation.

### QA

- [ ] Priority routes pass screenshot regression at all target viewports.
- [ ] WCAG AA color contrast is enabled and passes.
- [ ] Keyboard navigation and focus order pass.
- [ ] Reduced motion passes.
- [ ] 200% zoom preserves core actions.
- [ ] Performance does not regress beyond approved budgets.
- [ ] Auth, generation, checkout and admin smoke tests pass.

---

## 9. Highest-priority first implementation sprint

The first sprint should not attempt to redesign every page. It should deliver the foundation required to prevent rework:

1. replace repository `DESIGN.md`;
2. create approved Kalpivo SVG assets;
3. implement `KalpivoLogo`, `KalpivoMark` and `KalpivoSpark`;
4. migrate tokens and fonts with compatibility aliases;
5. split marketing and application button variants;
6. rebuild `/app/design-system` as the visual acceptance gallery;
7. rebrand root metadata and all five shells behind a feature flag;
8. add CI checks for old brand strings, legacy colors, undefined variables and unsupported utility classes;
9. capture and approve the first Kalpivo visual baselines;
10. only then begin the homepage and public-site rebuild.

This sprint creates a stable Kalpivo foundation without risking the generation, billing, authentication or administrative backend behavior.
