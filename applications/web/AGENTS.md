# Web Application

- Build with Next.js App Router and strict TypeScript.
- Own public pages, SEO, auth, dashboards, admin, billing, project APIs, and job submission.
- Never perform long-running AI or media work in request handlers; enqueue it in Redis/BullMQ.
- Validate every boundary, authorize every resource, and use idempotency for payments and job creation.
- Read/write permanent state through PostgreSQL; access media through signed MinIO URLs.
- Include accessibility, responsive UI, structured logs, tests, and safe error messages.

## UI/UX upgrade

 - The active visual and UX source of truth is `DESIGN.md` at the repository root.
 - The phased execution plan lives in `docs/plan/iss-ui-ux-upgrade-plan/`. Always consult `ui-ux-implementation-plan.md`, `ui-ux-todos.md` and `ui-ux-route-file-matrix.md` before introducing new pages, components or routes.
 - Shared primitives live in `packages/ui`. Reuse them before adding app-local alternatives. Migration of the legacy `applications/web/src/components/ui.tsx` is in progress.
 - Page-level composition lives in `src/components/shells/` (Public, Auth, Customer, Admin, Editor) and `src/components/marketing/`.
 - All marketing copy, auth copy and conversion copy must come from typed content modules under `src/content/` once Phase 9 lands.
 - Route redirects for the customer migration to `/app/*` are added incrementally; see the matrix for the canonical mapping.
