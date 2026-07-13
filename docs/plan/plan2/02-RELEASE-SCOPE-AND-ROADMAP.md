# Release Scope and Roadmap

## 1. Release 1 — production core

Release 1 is the only scope that may be described as production-ready after all gates pass.

### User capabilities

- Account lifecycle: signup, verification, login, reset, onboarding, logout, session list/revoke, password/email/profile management, account export/delete.
- Workspace and project lifecycle: active workspace, invitations and roles, project create/read/update/archive/trash/restore/delete.
- Upload and asset lifecycle: direct upload, validation, metadata, previews, signed download, search/filter, folders/tags, versions, lineage, trash/restore/delete.
- Image generation through mock AI.
- Background removal through mock AI.
- Visible-watermark removal through mock AI with rights attestation and abuse controls.
- Mock video generation only if durable ingestion, poster generation, playback, cancellation, retry, and credit gates pass.
- Selected real local tools: image resize/crop/rotate/compress/convert and video probe/trim/transcode/join/export presets.
- Credits, plan entitlement, mock checkout/top-up, usage, invoice PDF, notifications, support.

### Administrator capabilities

- Users, sessions, suspension/ban, workspaces/members.
- Providers and models, secrets, health, capability/pricing, concurrency and spend controls.
- Jobs, attempts, events, cancellation/retry, dead letters.
- Credits, plans, invoices, payments, refunds/adjustments.
- Moderation, abuse evidence, watermark-removal audit.
- Storage, queue, worker, provider, backup, and system health.
- Support queue and replies.
- Feature flags controlling every unreleased module.

## 2. Release 1.1 — media workflow expansion

- Image variations, inpainting/object removal, upscale/enhance.
- Video input generation, frame extraction, subtitles, overlays, crossfade, richer export presets.
- Collections, comments, review links where complete.
- Template apply flow and expanded brand-kit application.

## 3. Release 2 — editor

- Browser editor behind `EditorAdapter` and editor-session APIs.
- Timeline, trim/split, ordering, transforms, overlays, captions, audio tracks, undo/redo, autosave, proxy media, preview, server render/export.
- OpenCut integration only under the isolation rules in the editor integration document.

## 4. Release 3 — audio, ads, and publishing

- Voiceover/music generation through mock provider contracts.
- Product-ad storyboard and scene generation.
- Campaigns and publish scheduling.
- External social integrations only after security, token storage, retry, reconciliation, and user consent gates pass.

## 5. Release 4 — ecosystem and advanced collaboration

- Public API keys and SDK.
- MCP/editor automation.
- Characters, voices, product catalogs, public galleries, affiliates/referrals.
- Advanced review/approval and organization controls.

## 6. Scope enforcement

Each route and navigation element must be represented in a server-side feature manifest:

| Field | Meaning |
|---|---|
| key | stable feature identifier |
| release | target release |
| state | hidden/internal/beta/released |
| routes | all routes exposed by the feature |
| capabilities | required authorization capabilities |
| entitlement | required plan/limit |
| owner | implementation owner |
| test IDs | acceptance tests that prove release |
| rollback | disable/recovery action |

A route cannot become `released` until all referenced acceptance tests are green in staging.
