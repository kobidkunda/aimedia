# Stage 8 Todos: Complete User Product Workflows and Creator Experience

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan8.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Create hub and generators

- [x] Implement task-first creation for text-to-video, image-to-video, image generation, editing, upscale and supported watermark tools.
- [x] Implement beginner and professional modes.
- [x] Display exact credit estimate, model, output count, expected duration and remaining balance before submission.
- [x] Preserve prompt, inputs and settings after failure.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Projects and assets

- [x] Implement project create, rename, duplicate, archive, trash and restore.
- [x] Implement project assets, generations, storyboards, exports, activity and settings.
- [x] Implement asset search, filters, collections, favorites, tags, details, versions and bulk actions.
- [x] Implement robust empty states and sample projects.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Product advertisement builder

- [x] Implement product input, URL extraction, audience, concept generation, storyboard, scene generation, review and final export.
- [x] Implement product identity locks, logo/label preservation controls and approved claims.
- [x] Implement multiple hooks, languages, aspect ratios and campaign variants.
- [x] Implement cost estimate before generating all scenes.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Smart joiner and editor

- [x] Implement multi-clip upload, ordering, trim, direct joins, crossfades, transition options, audio matching, overlays, subtitles and export.
- [x] Implement timeline autosave and version history.
- [x] Implement selected-clip properties and AI actions without blocking normal editing.
- [x] Implement final quality report and downloadable outputs.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Collaboration and account experience

- [x] Implement workspaces, member invites, roles, comments, review links and approvals.
- [x] Implement billing, credits, invoices, usage, settings, sessions, security and privacy pages.
- [x] Implement notifications and persistent job tray.
- [x] Implement help, support tickets and contextual issue reporting.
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

- [x] Run Playwright end-to-end tests for every primary journey.
- [x] Test insufficient credits, provider unavailable, generation failure, upload failure and export failure states.
- [x] Test mobile creation, review, approval and download workflows.
- [x] Test autosave, resume after refresh and version restoration.
- [x] Test multi-user collaboration and permission boundaries.
- [x] Run usability review against the generated UI references and accessibility criteria.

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
