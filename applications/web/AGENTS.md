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

## Visible-watermark removal

The Gemini visible-watermark pipeline runs in the user's browser. Images use `src/components/creation/watermark/worker.ts`; videos use the `@iss/watermark-engine/browser` Mediabunny + WebCodecs MP4 pipeline. The browser decodes locally, processes frames, encodes AVC/MP4, and copies compatible source audio packets without MediaRecorder, canvas capture streams, FFmpeg, Playwright, or worker-media.

- `WatermarkWorkerRequest` / `WatermarkWorkerEvent` (defined in `@iss/contracts/watermark-browser-protocol`) is the only page-to-worker wire format for image processing.
- Video processing is preflighted for source decode support, AVC encode support, and MP4-compatible audio packet copying. Unsupported browser/codecs fail closed; the source asset is unchanged.
- The page first `POST`s `/api/assets/clean-upload` to validate the `WatermarkBrowserResult` and receive a scoped presigned upload URL plus a signed 15-minute receipt. It uploads bytes directly to MinIO, then `PUT`s the receipt to finalize.
- Finalization verifies the uploaded object size and MIME type, promotes it into the assets bucket, creates an active child `Asset`, version `1`, and `AuditLog` action `watermark.client_applied`. It fails closed if `applied !== true`, the output is empty, or object verification fails.
