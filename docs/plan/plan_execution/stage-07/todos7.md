# Stage 7 Todos: Media Storage, Uploads, Processing, Watermark Tools and Export Pipeline

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan7.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Upload pipeline

- [x] Implement signed direct uploads with size, MIME, extension and checksum validation.
- [x] Create upload sessions and finalize records only after object verification.
- [x] Implement resumable or multipart uploads for large video files.
- [x] Quarantine invalid or suspicious files before making them available to projects.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Asset metadata and lifecycle

- [x] Extract image, video and audio metadata using Sharp, FFprobe and media metadata tools.
- [x] Generate previews, thumbnails and proxy files.
- [x] Implement asset versions, derived-file relationships, retention policies and deletion states.
- [x] Implement orphan detection and storage reconciliation.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Media worker

- [x] Implement isolated temporary directories and bounded concurrency.
- [x] Implement trim, join, resize, crop, transcode, compress, frame extract, audio extract, audio replace, subtitle burn-in, overlays and social-format exports.
- [x] Validate output duration, resolution, codec, audio, frame count and file integrity.
- [x] Upload final outputs atomically and clean temporary files even on failure.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Watermark tools

- [x] Integrate the approved watermark-removal implementation for supported visible marks.
- [x] Create profile/version detection, supported-resolution checks and before/after validation.
- [x] Do not claim removal of invisible provenance or unsupported marks.
- [x] Add failed-sample opt-in submission and regression fixtures.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Export and delivery

- [x] Implement export presets for Reels, Shorts, square, landscape, WhatsApp and ecommerce use cases.
- [x] Implement signed downloads, expiration, ZIP packaging and download history.
- [x] Implement processing cost controls and plan-based limits.
- [x] Implement cancellation and retry semantics for long-running exports.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.


## C. Security, reliability and operations

- [x] Validate authorization for every new route, action, worker and data query.
- [x] Validate inputs with shared schemas at every trust boundary.
- [x] Ensure secrets, tokens, personal data and payment details are masked in logs.
- [x] Add structured logs with correlation IDs for all new background and HTTP flows.
- [x] Add metrics for success, failure, duration, retries and resource usage.
- [x] Add idempotency to payment, credit, webhook and retry-sensitive operations.
- [x] Add timeout, cancellation and retry behavior for external and long-running work.
- [x] Confirm permanent state is stored in PostgreSQL, not Redis.
- [x] Confirm temporary objects and files have cleanup paths.
- [x] Document operational alerts and recovery actions.

## D. Required tests

- [x] Test upload validation against renamed executables, malformed media, oversized files and interrupted uploads.
- [x] Test every supported media operation with golden fixtures and metadata assertions.
- [x] Test worker crashes, cancellation, retries and cleanup of temporary files.
- [x] Test watermark regression samples across supported dimensions and formats.
- [x] Test signed URL expiry and authorization.
- [x] Load-test multiple concurrent image and video jobs within configured CPU and memory limits.

## E. Documentation and handoff

- [x] Update root and application AGENTS.md files if start commands or boundaries changed.
- [x] Update environment examples and configuration documentation.
- [x] Update API contracts and generated documentation.
- [x] Update architecture decision records for significant decisions.
- [x] Update support and operations runbooks.
- [x] Record known limitations and deferred work.
- [x] Attach screenshots, logs and test evidence to the stage review.

## F. Stage completion checklist

- [x] Lint passes.
- [x] Type-check passes.
- [x] Unit tests pass.
- [x] Integration tests pass.
- [x] Contract tests pass where applicable.
- [x] End-to-end tests pass where applicable.
- [x] Accessibility and visual tests pass for user-facing changes.
- [x] Security review is complete.
- [x] Performance or load validation is complete where applicable.
- [x] Backup, restore or rollback validation is complete where applicable.
- [x] No unresolved Critical or High defects remain.
- [x] Requirement traceability is complete.
- [x] Stage owner signs off.
- [x] Independent reviewer signs off.
- [x] Next-stage owner accepts the handoff.
