# Kalpivo UI/UX production implementation plan

## 1. Goal and verified repository state

Promote the approved Kalpivo visual language from isolated templates into the live website, customer workspace and admin surfaces without altering existing domain behavior.

The live `main` branch already contains:

- the Kalpivo brand foundation and metadata;
- 115 optimized interface assets under `applications/web/public/kalpivo-v2/`;
- 30 data-driven templates in `applications/web/src/data/kalpivo-v2-preview-data.ts`;
- the shared `PublicScreen`, `WorkspaceScreen` and `AdminScreen` renderers;
- isolated routes under `/design-preview/*`.

The generated screenshots are visual targets, not production assets. Production pages must use coded components and the optimized WebP/JPG/SVG media already stored in the repository.

## 2. Exact code and asset locations

### Template configuration

```text
applications/web/src/data/kalpivo-v2-preview-data.ts
```

### Shared template renderers

```text
applications/web/src/components/kalpivo-v2/PublicScreen.tsx
applications/web/src/components/kalpivo-v2/WorkspaceScreen.tsx
applications/web/src/components/kalpivo-v2/AdminScreen.tsx
applications/web/src/components/kalpivo-v2/KalpivoDesignPreview.tsx
```

### Preview routes

```text
/design-preview/frontend/{screen}
/design-preview/user/{screen}
/design-preview/admin/{screen}
```

### Production media

```text
applications/web/public/kalpivo-v2/
├── backgrounds/
├── illustrations/
└── media/
```

Important paths:

| Purpose | Public path |
|---|---|
| Spectrum background | `/kalpivo-v2/backgrounds/spectrum-mesh-dark.svg` |
| Spectrum CTA wave | `/kalpivo-v2/backgrounds/spectrum-wave-dark.svg` |
| Spark illustration | `/kalpivo-v2/illustrations/spark-orb.svg` |
| Homepage workspace | `/kalpivo-v2/media/creative-workspace-marketing-landscape.webp` |
| Campaign builder | `/kalpivo-v2/media/campaign-builder-marketing-landscape.webp` |
| Model catalogue | `/kalpivo-v2/media/model-cubes-landscape.webp` |
| Tools | `/kalpivo-v2/media/creative-toolbox-landscape.webp` |
| Pricing | `/kalpivo-v2/media/pricing-k-cube-landscape.webp` |
| Ecommerce | `/kalpivo-v2/media/ecommerce-workspace-landscape.webp` |
| Enterprise | `/kalpivo-v2/media/enterprise-architecture-landscape.webp` |
| Serum landscape | `/kalpivo-v2/media/radiant-glow-serum-landscape.webp` |
| Serum square | `/kalpivo-v2/media/radiant-glow-serum-square.webp` |
| Serum thumbnail | `/kalpivo-v2/media/radiant-glow-serum-thumb.webp` |

Usage:

```tsx
<img
  src="/kalpivo-v2/media/radiant-glow-serum-landscape.webp"
  alt="Radiant Glow serum in a premium product scene"
/>
```

## 3. Route-to-template map

### Public website

| Key | Target route |
|---|---|
| `home` | `/` |
| `features` | `/features` |
| `product-ads` | `/product-ads` |
| `models` | `/models` |
| `templates` | `/templates` |
| `tools` | `/tools` |
| `pricing` | `/pricing` |
| `ecommerce` | `/solutions/ecommerce` |
| `customers` | `/customers` |
| `enterprise` | `/enterprise` |

### Customer workspace

| Key | Target route |
|---|---|
| `home` | `/app` |
| `create` | `/app/create` |
| `projects` | `/app/projects` |
| `assets` | `/app/assets` |
| `image-studio` | `/app/create/image` |
| `video-studio` | `/app/create/video` |
| `product-ad` | `/app/create/product-ad` |
| `templates` | `/app/templates` |
| `analytics` | `/app/analytics` |
| `billing` | `/app/billing` |

### Admin

| Key | Target route |
|---|---|
| `overview` | `/admin` |
| `users` | `/admin/users` |
| `workspaces` | `/admin/workspaces` |
| `providers` | `/admin/providers` |
| `models` | `/admin/models` |
| `routing` | `/admin/routing` |
| `jobs-queues` | `/admin/jobs` plus queues/workers |
| `billing-revenue` | plans, subscriptions, payments and reconciliation |
| `trust-moderation-support` | moderation and support |
| `infrastructure-security-audit` | infrastructure, security, backups and audit |

## 4. Phase 0 — Freeze current behavior

1. Branch from the exact `main` revision.
2. Record baseline results for lint, typecheck, tests and build.
3. Capture current public, customer and admin routes at desktop and mobile widths.
4. Record existing console, API, hydration and accessibility failures separately.
5. Use a visual feature flag until each route family passes its release gates.

Recommended flag:

```text
NEXT_PUBLIC_BRAND_THEME=kalpivo-v2
```

Do not bind API, database or worker migrations to this flag.

## 5. Phase 1 — Shared foundation

Target files:

```text
applications/web/src/app/kalpivo-foundation.css
applications/web/src/lib/brand-config.ts
applications/web/src/components/brand/
applications/web/public/brand/
packages/ui/src/styles/tokens.css
```

Tasks:

- Keep Kalpivo Navy, Spectrum, semantic states and focus colors as tokens.
- Keep Satoshi optional and licensed; Inter remains the production fallback.
- Consolidate duplicate shell, button, card, input, badge, table and drawer variants.
- Preserve all `@iss/*` package names, database identifiers, cookies, queues and storage keys.
- Run `node applications/web/scripts/verify-kalpivo-v2-assets.mjs` after asset or template changes.

## 6. Phase 2 — Approve all 30 templates

1. Open `/design-preview`.
2. Compare each coded template with the approved design artifacts during design review; do not ship full-page screenshots as runtime UI.
3. Review each coded template at 1440, 1280, 1024, 768, 390 and 320 pixels.
4. Approve hierarchy, responsive collapse, keyboard focus and contrast.
5. Identify every fictional field that requires a live loader.
6. Do not copy impossible screenshot density into small viewports.
7. Keep one dominant spectrum CTA per marketing band and use restrained accents in operational UI.

## 7. Phase 3 — Public website promotion

Order:

1. `/`
2. `/features`
3. `/product-ads`
4. `/models`
5. `/templates`
6. `/tools`
7. `/pricing`
8. `/solutions/ecommerce`
9. `/customers`
10. `/enterprise`

Rules:

- Keep `PublicShell` and move approved sections into reusable marketing components.
- Obtain plan, price and credit values from one server-side source.
- Use coded UI and optimized assets, never full screenshots.
- Publish only verified totals, customer claims, logos, testimonials and certifications.
- Add metadata, canonical URLs, structured data and descriptive alt text per route.

## 8. Phase 4 — Customer workspace promotion

Order:

1. `/app`
2. `/app/create`
3. `/app/projects`
4. `/app/assets`
5. `/app/create/image`
6. `/app/create/video`
7. `/app/create/product-ad`
8. `/app/templates`
9. `/app/analytics`
10. `/app/billing`

Preserve real loaders and actions for projects, assets, jobs, credits and billing. Show estimated and reserved credits before generation. Keep the global job tray available while jobs run.

Suggested studio components:

```text
ImagePromptPanel
ReferenceImagePicker
ImageModelSettings
ImageCostSummary
GenerationCanvas
GenerationHistory
ResultActions

VideoModeSelector
VideoSettings
SceneCanvas
StoryboardStrip
SceneProperties
RenderSettings
Timeline

ProductStep
CampaignStep
ConceptStep
StoryboardStep
GenerateStep
EditStep
ExportStep
```

Do not expose controls unsupported by current provider or worker contracts.

## 9. Phase 5 — Admin promotion

Order:

1. `/admin`
2. `/admin/users`
3. `/admin/workspaces`
4. `/admin/providers`
5. `/admin/models`
6. `/admin/routing`
7. jobs, queues and workers
8. plans, subscriptions, payments and reconciliation
9. moderation and support
10. infrastructure, security, backups and audit

Rules:

- Always display the active environment.
- Sensitive actions require reason, scope, confirmation and an audit event.
- Use dense tables and restrained decoration.
- Every status needs icon plus readable text.
- Never display example API keys, provider URLs, financial values or incident claims.
- Routing simulations must be non-mutating and backed by a real API.

## 10. Data binding

### Public

- Plans and prices: existing billing/plan source.
- Models: customer-safe capability, inputs, quality, speed and estimated credits.
- Templates: one shared public/authenticated contract.
- Customer stories: verified evidence only.
- Trust/enterprise: controls and certifications actually held.

### Customer

| UI area | Live source |
|---|---|
| Credits | available, reserved, allocation, renewal and forecast |
| Active jobs | queue/job loader with progress and ETA when available |
| Projects | authenticated project loader |
| Assets | asset API, signed thumbnails and provenance |
| Studios | existing request schemas and cost estimate |
| Analytics | generation, credits, turnaround and failure data |
| Billing | current plan, ledger, invoices and payment boundary |

Do not invent collaborator counts, engagement uplift, conversions, brand completeness or completion percentages.

### Admin

| UI area | Live source |
|---|---|
| Overview | users, jobs, provider cost, storage and incidents |
| Users/workspaces | paginated authorized queries |
| Providers | health, latency, limits, credentials, spend and failover |
| Models | provider mapping, raw cost, credits, margin and success |
| Routing | current rules and non-mutating evaluation |
| Jobs/queues | BullMQ jobs, workers, retries and logs |
| Commercial | subscriptions, payments, invoices, refunds and ledgers |
| Trust/support | moderation, policy, ticket and audit data |
| Infrastructure | service health, deployments, backups and security events |

Safe route pattern:

```tsx
export default async function Page() {
  const data = await loadAuthorizedRouteData();
  return <ProductionKalpivoScreen data={data} />;
}
```

Presentation components must not query Prisma directly, bypass authorization, call providers directly or mutate credits outside established services.

## 11. Testing and release

Run:

```bash
node applications/web/scripts/verify-kalpivo-v2-assets.mjs
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

Browser coverage:

- all 30 design-preview templates;
- every promoted production route;
- desktop, tablet and mobile breakpoints;
- authenticated and unauthorized states;
- empty, loading, processing, success and failure states;
- reduced-motion mode and 200% zoom.

Critical checks:

- project, asset and job access remains tenant-scoped;
- admin actions remain protected and audited;
- credit estimate, reservation, settlement and refund behavior remains correct;
- billing values remain server-driven;
- generation stays in BullMQ workers, not request handlers;
- media stays in object storage;
- the active admin environment remains visible.

Progressive rollout:

1. Merge isolated template navigation and verifier changes.
2. Approve visual deltas.
3. Promote one route family behind the visual flag.
4. Run browser, accessibility and domain tests.
5. Enable for internal users.
6. Enable for a small production cohort.
7. Observe errors, conversion, job completion and support volume.
8. Expand after a clean monitoring window.

## 12. Rollback

- Disable the visual feature flag first.
- Revert presentation commits without reverting database, billing or worker code.
- Keep old components until the whole route family passes release gates.
- Never roll back payment, credit or provider records as part of a visual rollback.
