# File-by-File Change Map

## Critical existing files

| File | Required change |
|---|---|
| `applications/worker-generation/src/index.ts` | Replace double debit, add attempts/cancel/retry/output ingestion/durable assets/notifications. |
| `packages/billing/src/index.ts` | Replace latest-ledger concurrency model with serialized account/reservation state machine. |
| `packages/db/prisma/schema.prisma` | Extend Job/CreditReservation/Asset/UploadSession/Workspace constraints and relations; do not duplicate models. |
| `applications/web/src/app/api/jobs/route.ts` | Shared schema, safe catalog, idempotency field, immutable scope, atomic reservation/outbox, list/detail separation. |
| `applications/web/src/app/api/assets/route.ts` | Replace metadata-only create with upload-session lifecycle and real completion. |
| `packages/storage/src/index.ts` | Upload lifecycle, signed preview/download, head/copy/delete/reconciliation helpers. |
| `applications/web/src/app/api/settings/openai/route.ts` | Remove from customer settings; make admin-only provider workflow or delete. |
| `applications/web/src/app/api/providers/route.ts` | Protect admin inventory; create safe customer model catalog. |
| `applications/worker-media/src/index.ts` | Use asset IDs, download/process/upload before temp cleanup, support typed operations. |
| `packages/media/src/index.ts` | Harden FFmpeg filters/path escaping/progress/limits; add golden tests. |
| `applications/worker-media/Dockerfile` | Install/pin FFmpeg/ffprobe and run smoke/non-root. |
| `applications/mock-openai/*` | Dockerfile, health, capabilities, deterministic fixtures, failure injection, internal auth. |
| `compose.app.yaml` | Add mock provider, migrations, health checks, restart/resource policies. |
| `infrastructure/compose.yaml` | Create all required buckets and health/backup policy. |
| `applications/web/src/app/(dashboard)/projects/[projectId]/page.tsx` | Authorized project query and complete tabs/actions. |
| `applications/web/src/app/(dashboard)/settings/SettingsClient.tsx` | Remove provider secret/base URL; add account/security/preferences/workspace settings. |
| `applications/web/src/data/marketing-configs.ts` | Replace unrelated Lunexa copy with AI media positioning and valid CTAs. |
| `applications/web/src/data/dashboard-configs.ts` | Remove unrelated revenue/customer fake data. |
| `applications/web/src/components/PagePrimitives.tsx` | Remove released-page StateGrid/fake states; retain only legitimate loading/empty/error components. |

## New recommended files/packages

- `packages/editor-contract/*`
- `packages/job-state/*` or a clearly owned shared state service
- `packages/uploads/*` or storage upload-domain service
- `packages/catalog/*` for safe customer model catalog
- `applications/web/src/app/api/uploads/init/route.ts`
- `applications/web/src/app/api/uploads/[uploadId]/complete/route.ts`
- `applications/web/src/app/api/jobs/[jobId]/route.ts`
- `applications/web/src/app/api/jobs/[jobId]/cancel/route.ts`
- `applications/web/src/app/api/jobs/[jobId]/retry/route.ts`
- `applications/web/src/app/api/catalog/models/route.ts`
- dedicated image/background/watermark/video pages under the existing dashboard route group
- asset detail/version/download/folder/tag/bulk routes and UI
- workspace/member/invitation APIs and pages
- notification and support-thread APIs/pages
- Playwright E2E project and production-like test compose

## Existing page inventory (37)

- `applications/web/src/app/(admin)/admin/audit-log/page.tsx`
- `applications/web/src/app/(admin)/admin/live/page.tsx`
- `applications/web/src/app/(admin)/admin/models/page.tsx`
- `applications/web/src/app/(admin)/admin/moderation/page.tsx`
- `applications/web/src/app/(admin)/admin/page.tsx`
- `applications/web/src/app/(admin)/admin/pricing/page.tsx`
- `applications/web/src/app/(admin)/admin/providers/page.tsx`
- `applications/web/src/app/(admin)/admin/users/page.tsx`
- `applications/web/src/app/(dashboard)/assets/page.tsx`
- `applications/web/src/app/(dashboard)/billing/page.tsx`
- `applications/web/src/app/(dashboard)/brand-kits/page.tsx`
- `applications/web/src/app/(dashboard)/create/page.tsx`
- `applications/web/src/app/(dashboard)/dashboard/page.tsx`
- `applications/web/src/app/(dashboard)/help/page.tsx`
- `applications/web/src/app/(dashboard)/projects/[projectId]/page.tsx`
- `applications/web/src/app/(dashboard)/projects/page.tsx`
- `applications/web/src/app/(dashboard)/settings/page.tsx`
- `applications/web/src/app/(dashboard)/templates/page.tsx`
- `applications/web/src/app/(dashboard)/tools/page.tsx`
- `applications/web/src/app/(public)/about/page.tsx`
- `applications/web/src/app/(public)/blog/page.tsx`
- `applications/web/src/app/(public)/contact/page.tsx`
- `applications/web/src/app/(public)/customers/page.tsx`
- `applications/web/src/app/(public)/features/page.tsx`
- `applications/web/src/app/(public)/forgot-password/page.tsx`
- `applications/web/src/app/(public)/integrations/page.tsx`
- `applications/web/src/app/(public)/login/page.tsx`
- `applications/web/src/app/(public)/onboarding/page.tsx`
- `applications/web/src/app/(public)/pricing/page.tsx`
- `applications/web/src/app/(public)/reset-password/page.tsx`
- `applications/web/src/app/(public)/resources/page.tsx`
- `applications/web/src/app/(public)/signup/page.tsx`
- `applications/web/src/app/(public)/solutions/page.tsx`
- `applications/web/src/app/(public)/verification/page.tsx`
- `applications/web/src/app/maintenance/page.tsx`
- `applications/web/src/app/offline/page.tsx`
- `applications/web/src/app/page.tsx`

## Existing API inventory (21)

- `applications/web/src/app/api/admin/credit-adjustments/route.ts`
- `applications/web/src/app/api/admin/jobs/route.ts`
- `applications/web/src/app/api/admin/models/route.ts`
- `applications/web/src/app/api/admin/moderation/route.ts`
- `applications/web/src/app/api/admin/providers/route.ts`
- `applications/web/src/app/api/admin/roles/[roleName]/permissions/route.ts`
- `applications/web/src/app/api/admin/users/route.ts`
- `applications/web/src/app/api/assets/route.ts`
- `applications/web/src/app/api/auth/[...all]/route.ts`
- `applications/web/src/app/api/billing/credits/route.ts`
- `applications/web/src/app/api/billing/invoices/route.ts`
- `applications/web/src/app/api/billing/payments/route.ts`
- `applications/web/src/app/api/brand-kits/route.ts`
- `applications/web/src/app/api/health/route.ts`
- `applications/web/src/app/api/jobs/route.ts`
- `applications/web/src/app/api/projects/route.ts`
- `applications/web/src/app/api/providers/route.ts`
- `applications/web/src/app/api/settings/openai/route.ts`
- `applications/web/src/app/api/support/route.ts`
- `applications/web/src/app/api/test-role/route.ts`
- `applications/web/src/app/api/users/profile/route.ts`

## Exact path correction from uploaded draft

Where the uploaded draft says `apps/web`, `apps/worker-*`, or `prisma/schema.prisma`, use this repository's actual paths:

- `applications/web`
- `applications/worker-generation`
- `applications/worker-media`
- `applications/worker-system`
- `packages/db/prisma/schema.prisma`
