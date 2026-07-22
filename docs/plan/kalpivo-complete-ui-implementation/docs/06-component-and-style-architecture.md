# 6. Component and Style Architecture

## Target layers

### Layer 1 — Tokens

Canonical tokens should live in the shared UI package and include:

- Brand colors.
- Semantic status colors.
- Dark and light surfaces.
- Typography families and scale.
- Spacing.
- Radii.
- Elevation.
- Motion durations.

Keep compatibility aliases until the route migration is complete.

### Layer 2 — Shared primitives

Use or extend `@iss/ui` for:

- Buttons.
- Inputs.
- Tabs.
- Dialogs and drawers.
- Tables.
- Cards.
- Status badges.
- Empty/loading/error feedback.
- Charts.

Do not create local copies of the same primitive in public, customer and admin code.

### Layer 3 — Product patterns

Create components for:

- Spectrum CTA band.
- Credit summary.
- Job progress.
- Model card.
- Asset card and detail drawer.
- Project card and detail drawer.
- Provider health row.
- Admin metric.
- Pricing plan.
- Generation result canvas.
- Storyboard scene.
- Timeline clip.

### Layer 4 — Shells

Public, customer, editor and admin shells remain separate. They share tokens and primitives but have different density, navigation and operational needs.

### Layer 5 — Routes

Route components load data and assemble product patterns. They should not redefine tokens or basic controls.

## CSS migration

The uploaded application uses one large global stylesheet. Do not rewrite it in one pull request.

1. Import `kalpivo-foundation.css` last.
2. Move new route-family CSS into scoped files.
3. Refactor one page family at a time.
4. Delete legacy selectors only after repository-wide search confirms no usage.
5. Run the hard-coded-color audit after each family.

## Gradient discipline

Use the full spectrum gradient for:

- Primary marketing CTA.
- Selected navigation edge.
- Critical visualization anchor.
- Brand illustration.

Do not use it on every card, border or icon. Operational UI needs clear hierarchy and low visual noise.

## Typography

- Satoshi: display headings when properly licensed.
- Inter: body, controls and production-safe fallback.
- JetBrains Mono: API requests, IDs, logs and code.
- Tabular numerals: credits, prices, latency, percentages and counts.

## Responsive behavior

- Public pages collapse to one column and keep one visible CTA.
- Customer desktop sidebars become bottom navigation on mobile.
- Dense admin tables require horizontal scrolling or card-based mobile alternatives.
- Creation studios use a full-screen canvas with bottom sheets on mobile; do not shrink the entire desktop editor.
