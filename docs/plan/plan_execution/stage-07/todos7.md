# Stage 7 Todos: Media Storage, Uploads, Processing, Watermark Tools and Export Pipeline

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan7.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Upload pipeline

- [ ] Implement signed direct uploads with size, MIME, extension and checksum validation.
- [ ] Create upload sessions and finalize records only after object verification.
- [ ] Implement resumable or multipart uploads for large video files.
- [ ] Quarantine invalid or suspicious files before making them available to projects.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Asset metadata and lifecycle

- [ ] Extract image, video and audio metadata using Sharp, FFprobe and media metadata tools.
- [ ] Generate previews, thumbnails and proxy files.
- [ ] Implement asset versions, derived-file relationships, retention policies and deletion states.
- [ ] Implement orphan detection and storage reconciliation.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Media worker

- [ ] Implement isolated temporary directories and bounded concurrency.
- [ ] Implement trim, join, resize, crop, transcode, compress, frame extract, audio extract, audio replace, subtitle burn-in, overlays and social-format exports.
- [ ] Validate output duration, resolution, codec, audio, frame count and file integrity.
- [ ] Upload final outputs atomically and clean temporary files even on failure.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Watermark tools

- [ ] Integrate the approved watermark-removal implementation for supported visible marks.
- [ ] Create profile/version detection, supported-resolution checks and before/after validation.
- [ ] Do not claim removal of invisible provenance or unsupported marks.
- [ ] Add failed-sample opt-in submission and regression fixtures.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 Export and delivery

- [ ] Implement export presets for Reels, Shorts, square, landscape, WhatsApp and ecommerce use cases.
- [ ] Implement signed downloads, expiration, ZIP packaging and download history.
- [ ] Implement processing cost controls and plan-based limits.
- [ ] Implement cancellation and retry semantics for long-running exports.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.


## C. Security, reliability and operations

- [ ] Validate authorization for every new route, action, worker and data query.
- [ ] Validate inputs with shared schemas at every trust boundary.
- [ ] Ensure secrets, tokens, personal data and payment details are masked in logs.
- [ ] Add structured logs with correlation IDs for all new background and HTTP flows.
- [ ] Add metrics for success, failure, duration, retries and resource usage.
- [ ] Add idempotency to payment, credit, webhook and retry-sensitive operations.
- [ ] Add timeout, cancellation and retry behavior for external and long-running work.
- [ ] Confirm permanent state is stored in PostgreSQL, not Redis.
- [ ] Confirm temporary objects and files have cleanup paths.
- [ ] Document operational alerts and recovery actions.

## D. Required tests

- [ ] Test upload validation against renamed executables, malformed media, oversized files and interrupted uploads.
- [ ] Test every supported media operation with golden fixtures and metadata assertions.
- [ ] Test worker crashes, cancellation, retries and cleanup of temporary files.
- [ ] Test watermark regression samples across supported dimensions and formats.
- [ ] Test signed URL expiry and authorization.
- [ ] Load-test multiple concurrent image and video jobs within configured CPU and memory limits.

## E. Documentation and handoff

- [ ] Update root and application AGENTS.md files if start commands or boundaries changed.
- [ ] Update environment examples and configuration documentation.
- [ ] Update API contracts and generated documentation.
- [ ] Update architecture decision records for significant decisions.
- [ ] Update support and operations runbooks.
- [ ] Record known limitations and deferred work.
- [ ] Attach screenshots, logs and test evidence to the stage review.

## F. Stage completion checklist

- [ ] Lint passes.
- [ ] Type-check passes.
- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] Contract tests pass where applicable.
- [ ] End-to-end tests pass where applicable.
- [ ] Accessibility and visual tests pass for user-facing changes.
- [ ] Security review is complete.
- [ ] Performance or load validation is complete where applicable.
- [ ] Backup, restore or rollback validation is complete where applicable.
- [ ] No unresolved Critical or High defects remain.
- [ ] Requirement traceability is complete.
- [ ] Stage owner signs off.
- [ ] Independent reviewer signs off.
- [ ] Next-stage owner accepts the handoff.
