# User Panel — 100% Feature Specification

## Global shell

### Required

- Server-authoritative active workspace selector.
- Navigation produced from feature manifest, capability, and entitlement.
- Global project/asset/job search or no search control.
- Notification bell with real unread count and dropdown.
- Credit balance, plan, storage usage, and queue state from APIs.
- Accessible desktop/mobile navigation, keyboard operation, focus states, and reduced-motion support.
- Connected account menu and real logout.

### Forbidden

- Fixed plan names, fake counters, decorative progress bars, dead buttons, placeholder links, customer access to provider settings, or admin/provider data.

## Dashboard `/dashboard`

- Overview cards: available/reserved credits, storage, active projects, running/failed jobs.
- Recent projects, jobs, assets, notifications, and support status.
- Quick actions only for released capabilities.
- Data scoped to active workspace/personal account.
- Each card links to a valid filtered destination.

## Create hub `/create`

- Cards for released operations only.
- Explain credit cost, supported inputs, output type, and expected processing behavior.
- Preserve project selection across flows.

## Image generation `/create/image`

- Project/model selector from safe catalog.
- Prompt, negative prompt, style, aspect ratio, dimensions, count, seed, format.
- Authoritative cost estimate and balance.
- Idempotent submit and duplicate-click prevention.
- Queue/running/progress/cancel/failure/retry states.
- Durable result cards with preview, download, rename, folder/tag, use as input, variation.
- Provenance: prompt, parameters, seed, model, cost, source job, timestamps.

## Background removal `/create/background-remove`

- Upload or select one supported image.
- Preview and validation.
- Optional refinement/edge controls.
- Mock AI job through common queue/credit path.
- Transparent PNG/WebP derivative and lineage.
- Before/after slider with checkerboard.
- Download, retry, use as input.

## Visible-watermark removal `/create/watermark-remove`

- Upload/select supported image.
- Mandatory user attestation of ownership or modification permission.
- Optional rectangle/polygon/mask editor.
- Store policy version, user, timestamp, source asset, mask, and job.
- Per-user/IP limits and abuse/audit visibility.
- Mock AI job, durable cleaned derivative, before/after comparison.
- Retry with edited mask and download.

## Video generation `/create/video`

Release only after:

- mock contract supports deterministic MP4 fixture;
- duration/aspect/input-image validation;
- durable ingestion, ffprobe metadata, poster, player, download;
- cancel/retry and exact credit handling;
- browser E2E.

## Projects `/projects` and `/projects/[id]`

- Create, rename, description, cover, archive, trash, restore, permanent delete.
- Search, filter, sort, pagination.
- Detail tabs: overview, assets, jobs, activity, settings.
- Project deletion handles jobs/assets/storage per documented retention.
- Authorization returns non-leaking 404/403 behavior.

## Assets `/assets` and `/assets/[id]`

- Grid/list, pagination, search, type/project/date/status filters, sort.
- Authorized thumbnail/preview and signed original download.
- Rename, folders, tags, bulk move/tag/trash/download.
- Detail: metadata, job provenance, lineage, versions, parent/children.
- Trash, restore, permanent delete.
- Storage quota and duplicate/checksum information.

## Tools `/tools/*`

Only expose implemented storage-backed operations:

- image resize, crop, rotate, flip, compress, convert;
- video probe, trim, resize/transcode, join, frame extraction, export presets;
- every operation selects assets, validates limits, creates a media job, saves derivative, and shows progress/result.

## Templates and brand kits

- Templates: browse published records, search/filter, detail, preview, apply into project/job parameters.
- Brand kits: full CRUD, colors, logo uploads, fonts/guidelines/product references, workspace scope, default selection.
- No static empty gallery presented as a finished feature.

## Billing `/billing`

- Plan and entitlements.
- Available/reserved credits.
- Usage by operation/model/project.
- Ledger with references.
- Mock checkout/top-up through the same settlement service used for a future real gateway.
- Subscription lifecycle if released.
- Invoice list and signed PDF download.
- Low-credit warnings.

## Notifications

- List, unread count, mark one/all read, preferences.
- Events for generation/media success/failure, cancellation, low balance, payment/invoice, invitation, support reply.

## Help/support

- Searchable release-accurate guides.
- Ticket create/list/detail.
- Threaded messages and attachments.
- Status, close/reopen, notifications.

## Settings

- Profile/avatar.
- Email/password and verification.
- Sessions/revoke.
- Preferences/default project/model/aspect.
- Notification preferences.
- Workspace/member/invitation settings based on role.
- Data export/delete.
- **No provider URL or API-key settings for normal users.**

## Later user modules

Editor, audio studio, ad builder, campaigns, publishing, API keys, referral/affiliate, public galleries, characters/voices/products, and advanced collaboration remain hidden until their own complete data/API/worker/security/testing packages pass.
