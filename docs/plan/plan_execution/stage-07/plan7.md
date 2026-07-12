# Stage 7: Media Storage, Uploads, Processing, Watermark Tools and Export Pipeline

## 1. Stage objective

Deliver secure and scalable media ingestion, processing and export workflows for image, video and audio operations.

## 2. Entry criteria

- MinIO buckets and signed URL support
- BullMQ queues
- FFmpeg, FFprobe and Sharp runtime
- Watermark tool licensing and binaries

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Upload pipeline

1. Implement signed direct uploads with size, MIME, extension and checksum validation.
2. Create upload sessions and finalize records only after object verification.
3. Implement resumable or multipart uploads for large video files.
4. Quarantine invalid or suspicious files before making them available to projects.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Asset metadata and lifecycle

1. Extract image, video and audio metadata using Sharp, FFprobe and media metadata tools.
2. Generate previews, thumbnails and proxy files.
3. Implement asset versions, derived-file relationships, retention policies and deletion states.
4. Implement orphan detection and storage reconciliation.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Media worker

1. Implement isolated temporary directories and bounded concurrency.
2. Implement trim, join, resize, crop, transcode, compress, frame extract, audio extract, audio replace, subtitle burn-in, overlays and social-format exports.
3. Validate output duration, resolution, codec, audio, frame count and file integrity.
4. Upload final outputs atomically and clean temporary files even on failure.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Watermark tools

1. Integrate the approved watermark-removal implementation for supported visible marks.
2. Create profile/version detection, supported-resolution checks and before/after validation.
3. Do not claim removal of invisible provenance or unsupported marks.
4. Add failed-sample opt-in submission and regression fixtures.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Export and delivery

1. Implement export presets for Reels, Shorts, square, landscape, WhatsApp and ecommerce use cases.
2. Implement signed downloads, expiration, ZIP packaging and download history.
3. Implement processing cost controls and plan-based limits.
4. Implement cancellation and retry semantics for long-running exports.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.


## 5. Cross-cutting execution sequence

1. Confirm the entry criteria and stage owner.
2. Convert every item in this plan into tracked implementation issues.
3. Assign dependencies, acceptance criteria and test requirements to each issue.
4. Implement shared contracts before page- or worker-specific code.
5. Implement the smallest end-to-end vertical slice and validate it before scaling horizontally.
6. Add structured logs, metrics, audit events and failure states while implementing—not after completion.
7. Add tests in the same pull request as the implementation.
8. Update architecture decisions and operational documentation whenever behavior changes.
9. Run the full stage verification suite in a clean environment.
10. Hold a stage-gate review and record pass, conditional pass or fail.

## 6. Testing and verification plan

- Test upload validation against renamed executables, malformed media, oversized files and interrupted uploads.
- Test every supported media operation with golden fixtures and metadata assertions.
- Test worker crashes, cancellation, retries and cleanup of temporary files.
- Test watermark regression samples across supported dimensions and formats.
- Test signed URL expiry and authorization.
- Load-test multiple concurrent image and video jobs within configured CPU and memory limits.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Signed upload service
- Asset metadata service
- Media worker
- Watermark processing module
- Export preset library
- Storage reconciliation jobs
- Golden media test suite

## 8. Acceptance criteria

- Every todo in `todos7.md` is checked or explicitly deferred with an approved issue.
- All stage tests pass from a clean checkout and clean infrastructure state.
- No open Critical or High severity defect remains.
- Medium defects have owners, deadlines and accepted risk.
- Documentation accurately matches the implemented commands and architecture.
- Audit, logging and error-handling requirements are implemented for every sensitive flow.
- The stage owner and reviewer sign off the stage gate.

## 9. Rollback and recovery requirements

- Identify all database, infrastructure, configuration and API-contract changes introduced by this stage.
- Document how to revert each change without losing authoritative data.
- Test rollback for every destructive or high-risk change.
- Preserve compatibility during rolling deployment where possible.
- Store recovery evidence with the stage review.

## 10. Risks and mitigations

- **Processing untrusted files without validation** — record a concrete mitigation, owner and trigger during stage planning.
- **Unbounded FFmpeg concurrency** — record a concrete mitigation, owner and trigger during stage planning.
- **Temporary file leaks** — record a concrete mitigation, owner and trigger during stage planning.
- **Unsupported watermark claims** — record a concrete mitigation, owner and trigger during stage planning.
- **Public object storage buckets** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
