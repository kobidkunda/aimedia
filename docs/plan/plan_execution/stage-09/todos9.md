# Stage 9 Todos: Admin Platform, Moderation, Support, CMS and Operational Control

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan9.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Admin shell and permissions

- [x] Implement admin navigation, role-based route guards and action-level permission checks.
- [x] Implement read-only views for auditors and limited actions for support, billing, moderation and operations roles.
- [x] Log every sensitive admin action with before/after values.
- [x] Require explicit reason for impersonation, bans, manual credits and refunds.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Operations pages

- [x] Implement dashboard, live operations, users, user detail, jobs, job detail, queues, workers, projects, media and storage pages.
- [x] Implement provider, model, pricing, routing, spend limit and test-generation pages.
- [x] Implement retry, cancel, refund and quarantine actions with confirmation flows.
- [x] Implement system status, incident and maintenance pages.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Financial administration

- [x] Implement plans, subscriptions, credit packs, ledger, payments, refunds, invoices, reconciliation and margin dashboards.
- [x] Implement exportable reports and filtered views.
- [x] Implement gateway health and webhook inspection.
- [x] Implement least-privilege approval for high-value refunds and manual adjustments.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Moderation and support

- [x] Implement prompt, upload and output moderation queues.
- [x] Implement abuse reports, appeals, copyright requests and consent records.
- [x] Implement support tickets, macros, attachments, SLA status and escalation.
- [x] Link tickets to user, project, job, payment and audit records.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 CMS, SEO and marketing operations

- [x] Implement pages, blog, FAQs, changelog, announcements, templates, SEO metadata, redirects and sitemap controls.
- [x] Implement coupons, referrals, affiliates, campaigns, banners and notification management.
- [x] Implement analytics and growth dashboards.
- [x] Implement feature flags and controlled rollouts.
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

- [x] Test admin permission matrix for every page and sensitive action.
- [x] Test audit logging completeness and immutability.
- [x] Test refund, manual-credit, provider-key and user-ban approval flows.
- [x] Test moderation queue assignment, decision, appeal and evidence preservation.
- [x] Test CMS preview/publish/unpublish and SEO metadata output.
- [x] Run visual regression and accessibility tests across all generated admin pages.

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
