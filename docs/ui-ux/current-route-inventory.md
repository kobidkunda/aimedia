---
title: ISS UI/UX Upgrade — Current Route Inventory
status: snapshot
generated: 2026-07-14
purpose: Records the routes present in `applications/web` before the redesign migration and assigns ownership and migration targets per the ISS UI/UX upgrade plan.
---

# Current Route Inventory

This document snapshots every public, authentication, customer and admin route in `applications/web/src/app` together with the data source and the target migration path defined in `docs/plan/iss-ui-ux-upgrade-plan/ui-ux-implementation-plan.md` and `ui-ux-route-file-matrix.md`.

## Conventions

- **Status legend:** `keep-and-reshape` (route remains at the same path but is rebuilt), `move` (route is renamed to a new canonical path), `add` (route is new), `remove` (route is deleted once callers are migrated).
- **Owner:** the engineering group that owns the visual + behavioural rebuild (Marketing, Customer, Admin, Auth, Billing, Platform).
- **Data source:** where the page gets its data from today. The plan requires that all pages consume real backend data via the application APIs (`applications/web/src/app/api/**`); visual fixtures are only acceptable in Storybook or explicit preview states.

## Public routes

| Route | Current files | Status | Owner | Data source | Migration target |
|---|---|---|---|---|---|
| `/` | `src/app/page.tsx`, `components/marketing-renderer.tsx`, `components/marketing-shell.tsx`, `data/marketing-configs.ts` | keep-and-reshape | Marketing | `marketingConfigs` static object (replace) | `src/app/page.tsx` rebuilds with `components/marketing/*` sections and real product content |
| `/features` | `src/app/(public)/features/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.features` | Workflow-led story rebuilt in place |
| `/solutions` | `src/app/(public)/solutions/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.solutions` | Solution index + `/solutions/[slug]` dynamic routes |
| `/pricing` | `src/app/(public)/pricing/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.pricing` | Pricing comparison + calculator |
| `/customers` | `src/app/(public)/customers/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.customers` | Case-study index + `/customers/[slug]` |
| `/integrations` | `src/app/(public)/integrations/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.integrations` | Categorised directory + detail pages |
| `/resources` | `src/app/(public)/resources/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.resources` | Resource hub + `/resources/[slug]` |
| `/blog` | `src/app/(public)/blog/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.blog` | Editorial index + `/blog/[slug]` |
| `/about` | `src/app/(public)/about/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.about` | Mission + responsible AI page |
| `/contact` | `src/app/(public)/contact/page.tsx` | keep-and-reshape | Marketing | `marketingConfigs.contact` | Routed inquiry experience |
| `/solutions/[slug]` | n/a | add | Marketing | n/a | Industry/role pages |
| `/models` | n/a | add | Marketing | Provider contract (TBD) | Model catalog + compare flow |
| `/templates` (public) | n/a | add | Marketing | Templates API (TBD) | Public template marketplace |
| `/tools`, `/tools/[slug]` | n/a | add | Marketing | Tool fixtures | Free-tool index + SEO/upload pages |
| `/enterprise` | n/a | add | Marketing | Static | Enterprise sales/trust page |
| `/trust` | n/a | add | Marketing | Security policy | Security + privacy page |
| `/status` | n/a | add | Platform | `/api/health` | Service status page |
| `/privacy`, `/terms`, `/acceptable-use`, `/copyright`, `/refund` | n/a | add | Marketing | Legal copy | Legal pages |

## Authentication routes

| Route | Current files | Status | Owner | Data source | Migration target |
|---|---|---|---|---|---|
| `/login` | `src/app/(public)/login/page.tsx` | keep-and-reshape | Auth | `better-auth` API + `/api/auth/*` | Split layout under `(auth)` |
| `/signup` | `src/app/(public)/signup/page.tsx` | keep-and-reshape | Auth | `better-auth` API | Minimum-friction signup |
| `/forgot-password` | `src/app/(public)/forgot-password/page.tsx` | keep-and-reshape | Auth | `better-auth` API | Focused recovery |
| `/reset-password` | `src/app/(public)/reset-password/page.tsx` | keep-and-reshape | Auth | `better-auth` API | Secure reset + session options |
| `/verification` | `src/app/(public)/verification/page.tsx` | keep-and-reshape | Auth | `better-auth` API | Verification + resend |
| `/onboarding` | `src/app/(public)/onboarding/page.tsx` | keep-and-reshape | Auth | User API | Goal → defaults → first project |
| `/two-factor` | n/a | add | Auth | `better-auth` two-factor plugin (TBD) | OTP/recovery/trusted device |
| `/invite/[token]` | n/a | add | Auth | Workspaces API | Workspace invitation acceptance |
| `/account-restricted` | n/a | add | Auth | Billing/auth API | Restriction reason + appeal |
| `/checkout` | n/a | add | Billing | `/api/billing/checkout` | Transparent plan checkout |
| `/purchase/success` | n/a | add | Billing | `/api/billing/checkout`, `/api/projects` | Unlock summary + continue project |

## Customer routes

| Current route | Current files | Status | Owner | Data source | Migration target |
|---|---|---|---|---|---|
| `/dashboard` | `src/app/(dashboard)/dashboard/page.tsx`, `components/dashboard-renderer.tsx` | move | Customer | `/api/users`, `/api/projects`, `/api/jobs`, `/api/billing/credits` | `/app` lifecycle-aware dashboard |
| `/create` | `src/app/(dashboard)/create/page.tsx` | move | Customer | `/api/jobs`, `/api/providers`, `/api/models` | `/app/create` task-first hub |
| `/create/image` | `src/app/(dashboard)/create/image/page.tsx` | move | Customer | `/api/jobs`, `/api/models` | `/app/create/image` studio |
| `/create/background-remove` | `src/app/(dashboard)/create/background-remove/page.tsx` | move | Customer | `/api/jobs` | `/app/create/joiner` (smart clip joiner) or task-first entry; revisit during Phase 7 |
| `/create/watermark-remove` | `src/app/(dashboard)/create/watermark-remove/page.tsx` | move | Customer | `/api/jobs` | `/app/create/watermark` workflow |
| `/projects` | `src/app/(dashboard)/projects/page.tsx` | move | Customer | `/api/projects` | `/app/projects` library |
| `/projects/[projectId]` | `src/app/(dashboard)/projects/[projectId]/page.tsx` | move | Customer | `/api/projects/[projectId]` | `/app/projects/[projectId]` workspace with full tab set |
| `/assets` | `src/app/(dashboard)/assets/page.tsx` | move | Customer | `/api/assets` | `/app/assets` visual library + details drawer |
| `/templates` | `src/app/(dashboard)/templates/page.tsx` | move | Customer | Templates API (TBD) | `/app/templates` saved/recommended |
| `/brand-kits` | `src/app/(dashboard)/brand-kits/page.tsx` | move | Customer | `/api/brand-kits` | `/app/brand` brand kit + compliance |
| `/tools` | `src/app/(dashboard)/tools/page.tsx` | move | Customer | Tools API (TBD) | `/app/tools` workflow index |
| `/billing` | `src/app/(dashboard)/billing/page.tsx` | move | Billing | `/api/billing/*` | `/app/billing` plans/forecast/methods/invoices/ledger |
| `/settings` | `src/app/(dashboard)/settings/page.tsx` | move | Customer | `/api/users/profile`, `/api/settings` | `/app/settings` complete account/security |
| `/help` | `src/app/(dashboard)/help/page.tsx` | move | Customer | `/api/support` | `/app/help` help + tickets |
| n/a | n/a | add | Customer | `/api/projects` | `/app/products` product library |
| n/a | n/a | add | Customer | Characters API (TBD) | `/app/characters` character library |
| n/a | n/a | add | Customer | Voices API (TBD) | `/app/voices` voice library |
| n/a | n/a | add | Customer | `/api/jobs` | `/app/jobs` job history + recovery |
| n/a | n/a | add | Customer | Exports API (TBD) | `/app/exports` export center |
| n/a | n/a | add | Customer | Analytics API (TBD) | `/app/analytics` insights |
| n/a | n/a | add | Customer | Workspaces API | `/app/team` team workspace |
| n/a | n/a | add | Customer | `/api/notifications` | `/app/notifications` notification center |
| n/a | n/a | add | Customer | Editor client (TBD) | `/app/editor/[projectId]` editor shell |
| n/a | n/a | add | Customer | Providers/models | `/app/create/video` video studio |
| n/a | n/a | add | Customer | Providers/models | `/app/create/product-ad` product campaign builder |
| n/a | n/a | add | Customer | Providers/models | `/app/create/director` long-video director |
| n/a | n/a | add | Customer | TTS providers | `/app/create/voiceover` voiceover studio |

## Admin routes

| Current route | Current files | Status | Owner | Data source | Migration target |
|---|---|---|---|---|---|
| `/admin` | `src/app/(admin)/admin/page.tsx` | keep-and-reshape | Admin | `/api/admin/users`, providers, billing, jobs | Operational overview + priority rail |
| `/admin/live` | `src/app/(admin)/admin/live/page.tsx` | keep-and-reshape | Admin | `/api/admin/jobs`, queues | Live operations workspace |
| `/admin/users` | `src/app/(admin)/admin/users/page.tsx` | keep-and-reshape | Admin | `/api/admin/users` | User workspace + context drawer |
| `/admin/providers` | `src/app/(admin)/admin/providers/page.tsx` | keep-and-reshape | Admin | `/api/admin/providers` | Provider health, latency, spend, failover |
| `/admin/models` | `src/app/(admin)/admin/models/page.tsx` | keep-and-reshape | Admin | `/api/admin/models` | Model catalog, margin, test sandbox |
| `/admin/pricing` | `src/app/(admin)/admin/pricing/page.tsx` | keep-and-reshape | Admin | `/api/billing/*` | Pricing simulation |
| `/admin/moderation` | `src/app/(admin)/admin/moderation/page.tsx` | keep-and-reshape | Admin | `/api/admin/moderation` | Three-column moderation workspace |
| `/admin/audit-log` | `src/app/(admin)/admin/audit-log/page.tsx` | keep-and-reshape | Admin | Audit API (TBD) | Audit log with before/after |
| `/admin/permissions`, `/admin/profitability`, `/admin/admin-users`, `/admin/margin-rules`, `/admin/system-health`, `/admin/roles`, `/admin/analytics` | `src/app/(admin)/admin/{permissions,profitability,admin-users,margin-rules,system-health,roles,analytics}/page.tsx` | keep-or-fold | Admin | TBD | Fold into grouped admin workspaces (People, AI Operations, Business, Trust/Support, Growth, Platform) |
| n/a | n/a | add | Admin | TBD | `/admin/workspaces`, `/admin/roles`, `/admin/invitations` (People) |
| n/a | n/a | add | Admin | `/api/admin/jobs` | `/admin/jobs`, `/admin/jobs/[jobId]`, `/admin/queues`, `/admin/workers`, `/admin/routing` |
| n/a | n/a | add | Admin | `/api/billing/*` | `/admin/plans`, `/admin/subscriptions`, `/admin/credits`, `/admin/payments`, `/admin/invoices`, `/admin/refunds`, `/admin/reconciliation` |
| n/a | n/a | add | Admin | TBD | `/admin/projects`, `/admin/media`, `/admin/storage`, `/admin/templates`, `/admin/cms`, `/admin/seo` |
| n/a | n/a | add | Admin | `/api/support` | `/admin/support`, `/admin/abuse`, `/admin/appeals`, `/admin/security`, `/admin/compliance` |
| n/a | n/a | add | Admin | Analytics API | `/admin/analytics`, `/admin/promotions`, `/admin/referrals`, `/admin/affiliates`, `/admin/notifications` |
| n/a | n/a | add | Admin | TBD | `/admin/api`, `/admin/webhooks`, `/admin/infrastructure`, `/admin/backups`, `/admin/incidents`, `/admin/settings` |

## Operational routes

| Route | Files | Notes |
|---|---|---|
| `/maintenance` | `src/app/maintenance/page.tsx` | Keep; ensure theme is consistent with new design |
| `/offline` | `src/app/offline/page.tsx` | Keep; rebuild with new design tokens |
| `/error`, `/not-found` | `src/app/error.tsx`, `src/app/not-found.tsx`, `src/app/global-error.tsx` | Keep; restyle with new design |

## Redirects required after migration

| From | To | Reason |
|---|---|---|
| `/dashboard` | `/app` | Canonical dashboard path |
| `/create` | `/app/create` | Create hub |
| `/projects/*` | `/app/projects/*` | Project routes |
| `/assets` | `/app/assets` | Asset library |
| `/templates` (authed) | `/app/templates` | Saved templates |
| `/brand-kits` | `/app/brand` | Brand kit |
| `/tools` (authed) | `/app/tools` | Workflow index |
| `/billing` | `/app/billing` | Billing |
| `/settings` | `/app/settings` | Settings |
| `/help` | `/app/help` | Help |

## API routes reused after redesign

The redesign must not change the existing `/api/**` contracts. The same APIs power:

- `/api/auth/*` — authentication flows
- `/api/projects*` — projects workspace
- `/api/assets*` — asset library
- `/api/jobs*` — generation jobs
- `/api/billing/*` — plans, invoices, payments, credits, checkout
- `/api/admin/*` — admin operations
- `/api/providers` — provider list
- `/api/workspaces*` — workspaces
- `/api/users*` — user profile
- `/api/support*` — tickets
- `/api/notifications` — notifications
- `/api/health` — status

