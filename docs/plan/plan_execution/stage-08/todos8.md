# Stage 8 Todos: Complete User Product Workflows and Creator Experience

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan8.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Create hub and generators

- [ ] Implement task-first creation for text-to-video, image-to-video, image generation, editing, upscale and supported watermark tools.
- [ ] Implement beginner and professional modes.
- [ ] Display exact credit estimate, model, output count, expected duration and remaining balance before submission.
- [ ] Preserve prompt, inputs and settings after failure.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Projects and assets

- [ ] Implement project create, rename, duplicate, archive, trash and restore.
- [ ] Implement project assets, generations, storyboards, exports, activity and settings.
- [ ] Implement asset search, filters, collections, favorites, tags, details, versions and bulk actions.
- [ ] Implement robust empty states and sample projects.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Product advertisement builder

- [ ] Implement product input, URL extraction, audience, concept generation, storyboard, scene generation, review and final export.
- [ ] Implement product identity locks, logo/label preservation controls and approved claims.
- [ ] Implement multiple hooks, languages, aspect ratios and campaign variants.
- [ ] Implement cost estimate before generating all scenes.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Smart joiner and editor

- [ ] Implement multi-clip upload, ordering, trim, direct joins, crossfades, transition options, audio matching, overlays, subtitles and export.
- [ ] Implement timeline autosave and version history.
- [ ] Implement selected-clip properties and AI actions without blocking normal editing.
- [ ] Implement final quality report and downloadable outputs.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 Collaboration and account experience

- [ ] Implement workspaces, member invites, roles, comments, review links and approvals.
- [ ] Implement billing, credits, invoices, usage, settings, sessions, security and privacy pages.
- [ ] Implement notifications and persistent job tray.
- [ ] Implement help, support tickets and contextual issue reporting.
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

- [ ] Run Playwright end-to-end tests for every primary journey.
- [ ] Test insufficient credits, provider unavailable, generation failure, upload failure and export failure states.
- [ ] Test mobile creation, review, approval and download workflows.
- [ ] Test autosave, resume after refresh and version restoration.
- [ ] Test multi-user collaboration and permission boundaries.
- [ ] Run usability review against the generated UI references and accessibility criteria.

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
