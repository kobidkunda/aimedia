---
title: ISS UI/UX Upgrade — Current Component Inventory
status: snapshot
generated: 2026-07-14
purpose: Records the existing UI components, the surface area they currently serve, and the migration target per the ISS UI/UX upgrade plan.
---

# Current Component Inventory

This document records the UI components present in `applications/web/src/components`, `packages/ui/src/components` and `applications/web/src/app/styles.css` together with the migration path required by `docs/plan/iss-ui-ux-upgrade-plan/ui-ux-implementation-plan.md`.

## Layer 1 — `packages/ui` (shared design system)

Canonical reusable primitives live in `packages/ui`. They are exported through `packages/ui/src/index.ts` and consumed by the Next.js application.

| Component | File | Purpose | Plan action |
|---|---|---|---|
| `Button` | `packages/ui/src/components/Button.tsx` | Pill action button | Restyle with approved tokens; add `link`, `icon`, `group` variants |
| `Badge` / `StatusPill` | `packages/ui/src/components/Badge.tsx` | Pill labels for status | Restyle; align with `tones` spec |
| `Card` / `CardSection` | `packages/ui/src/components/Card.tsx` | Surface container | Restyle; add raised / soft / cream variants |
| `Input` / `Textarea` / `Select` / `Field` | `packages/ui/src/components/Input.tsx` | Form controls | Add validation states, description, hint copy |
| `Tabs` | `packages/ui/src/components/Tabs.tsx` | In-page tabs | Keep; ensure keyboard arrows + roving focus |
| `Dialog` | `packages/ui/src/components/Dialog.tsx` | Modal dialog | Confirm focus trap + restoration |
| `Drawer` | `packages/ui/src/components/Drawer.tsx` | Side drawer | Confirm escape + overlay behaviour |
| `Toast` | `packages/ui/src/components/Toast.tsx` | Notification toast | Keep; consolidate status/aria-live |
| `Feedback` | `packages/ui/src/components/Feedback.tsx` | `Progress`, `Spinner`, `Skeleton` | Extend with `JobProgress`, `indeterminate` |
| `EmptyState` | `packages/ui/src/components/EmptyState.tsx` | Empty + error + permission states | Cover full state taxonomy |
| `Table` | `packages/ui/src/components/Table.tsx` | Basic table | Promote to `DataTable` with selection + sort + filter |
| `BarChart` / `Sparkline` | `packages/ui/src/components/Chart.tsx` | Simple data viz | Keep; add status colour palettes |

### Primitives to add

| Component | Purpose |
|---|---|
| `IconButton` | Square action button that exposes an accessible label |
| `LinkButton` | Pill-styled `<a>`/Next `<Link>` for in-page navigation |
| `ButtonGroup` | Connected buttons (segmented or split) |
| `SegmentedControl` | Mutually exclusive choice with shared visual rhythm |
| `Combobox` | Searchable single-select |
| `CommandMenu` | Global ⌘K palette |
| `Checkbox`, `RadioGroup`, `Switch` | Selection controls with a11y wiring |
| `FileDropzone` | Drag/drop or click-to-upload input with progress + errors |
| `Slider` | Numeric range with optional stepper |
| `Tooltip`, `Popover`, `Menu` | Hover/floating surfaces with focus behaviour |
| `Breadcrumbs`, `Pagination` | Hierarchical + paginated navigation |
| `Stat` | Numeric block (label + value + delta + caption) with tabular figures |
| `JobProgress` | Step-based generation progress (preparing → queued → running → done) |
| `CreditDisplay` | Credit balance + forecast pill |
| `PlanBadge` | Plan tier badge (free / starter / growth / scale / enterprise) |
| `MediaThumbnail` | Asset tile with status + type chip |
| `MediaPreview` | Full-bleed preview with metadata rail |
| `ComparisonSlider` | Before/after comparison for generation previews |
| `DataTable` | Sortable, filterable, selectable table |
| `PageState` | Empty/loading/error/permission/success state surface |
| `ConfirmActionDialog` | Sensitive confirmation with effect summary + required reason |

## Layer 2 — `applications/web/src/components` (app-level)

App-level components currently mix legacy marketing patterns with shell plumbing. The plan consolidates this into focused directories.

| File | Lines | Role | Plan target |
|---|---|---|---|
| `applications/web/src/components/marketing-renderer.tsx` | 71 | Generic one-layout-fits-all marketing page | **Remove**. Replaced by `components/marketing/*` sections used directly inside each `page.tsx`. |
| `applications/web/src/components/marketing-shell.tsx` | 29 | Public header + footer | **Replace** with `components/shells/PublicShell.tsx`. |
| `applications/web/src/components/dashboard-renderer.tsx` | 128 | Customer dashboard renderer | **Replace** with lifecycle-aware `<DashboardHome variant="new" \| "returning" \| "high-usage" />` consumed inside `applications/web/src/app/app/page.tsx`. |
| `applications/web/src/components/dashboard-shell.tsx` | 57 | Customer dashboard chrome | **Merge** useful behavior into `components/shells/CustomerShell.tsx` and delete. |
| `applications/web/src/components/AppShell.tsx` | 279 | Inline-styled customer/admin shell | **Split** into `CustomerShell` + `AdminShell` + `EditorShell`; remove inline styles. |
| `applications/web/src/components/ui.tsx` | 71 | Local duplicate of button + helpers | **Migrate** exports to `packages/ui`, deprecate, then delete. |
| `applications/web/src/components/PagePrimitives.tsx` | 63 | Page headings, eyebrow, helpers; includes `StateGrid` | **Keep** utilities; **remove** `StateGrid` from production (move to Storybook/design-system route). |
| `applications/web/src/components/brand.tsx` | 8 | Brand mark | Rebuild as `components/brand/BrandMark.tsx` with light/dark/compact/wordmark variants. |
| `applications/web/src/components/icons.tsx` | 50 | Local icon re-exports | Keep; ensure lucide parity. |

## Layer 3 — Global CSS

| File | Lines | Plan target |
|---|---|---|
| `applications/web/src/app/styles.css` | n/a | Demote to app-shell/marketing compatibility layer; route-level CSS Modules for studios/editor. |
| `packages/ui/src/styles/tokens.css` | 137 | Replace with approved semantic tokens (indigo `#533afd`, deep navy, 8px rhythm, motion/a11y tokens). |
| `packages/ui/src/styles/components.css` | 208 | Restyle all primitives to approved system; add new primitives. |

## New directories

| Directory | Purpose |
|---|---|
| `applications/web/src/components/shells/` | `PublicShell`, `AuthShell`, `CustomerShell`, `AdminShell`, `EditorShell`, `MobileBottomNav`, `GlobalJobTray`, `GlobalCommandMenu`, `WorkspaceSwitcher`, `CreditIndicator`, `NotificationCenter`, `AccountMenu` |
| `applications/web/src/components/marketing/` | `GradientHero`, `CreationPromptDemo`, `ProductWorkflowDemo`, `ProofStrip`, `OutcomeSelector`, `FeatureStory`, `ModelComparison`, `TemplateCarousel`, `BeforeAfter`, `CostComparison`, `CaseStudyCard`, `PricingPreview`, `CreditCalculator`, `TrustPanel`, `EthicalUrgencyBanner`, `FinalConversionBand` |
| `applications/web/src/components/customer/` | Customer-composed building blocks (dashboard widgets, project tiles, asset cards, upgrade surfaces) |
| `applications/web/src/components/admin/` | Admin-composed building blocks (entity drawers, audit rows, alert rails) |
| `applications/web/src/components/media/` | Media thumbnail / preview / comparison components |
| `applications/web/src/components/billing/` | Plan comparison, credit forecast, payment method cards, invoice rows |
| `applications/web/src/components/conversion/` | Reusable upgrade / first-result / ethical-urgency surfaces |
| `applications/web/src/content/` | Typed marketing, auth, state and upgrade copy modules |

## Replacement status

| Component / file | Status | Owner |
|---|---|---|
| `marketing-renderer.tsx` | remove | Marketing |
| `marketing-shell.tsx` | replace with `shells/PublicShell.tsx` | Marketing |
| `dashboard-renderer.tsx` | replace with `customer/DashboardHome.tsx` | Customer |
| `dashboard-shell.tsx` | merge into `shells/CustomerShell.tsx` then delete | Customer |
| `AppShell.tsx` | split into `shells/CustomerShell.tsx` + `shells/AdminShell.tsx` + `shells/EditorShell.tsx` | Customer/Admin |
| `ui.tsx` | migrate to `@iss/ui`, then delete | Platform |
| `PagePrimitives.tsx` `StateGrid` | move to design-system route | Platform |
| `brand.tsx` | rebuild as `components/brand/BrandMark.tsx` | Marketing |
| `tokens.css` | rewrite with approved tokens | Platform |
| `components.css` | restyle + extend | Platform |

