# Stage 9 Todos: Admin Platform, Moderation, Support, CMS and Operational Control

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan9.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Admin shell and permissions

- [ ] Implement admin navigation, role-based route guards and action-level permission checks.
- [ ] Implement read-only views for auditors and limited actions for support, billing, moderation and operations roles.
- [ ] Log every sensitive admin action with before/after values.
- [ ] Require explicit reason for impersonation, bans, manual credits and refunds.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Operations pages

- [ ] Implement dashboard, live operations, users, user detail, jobs, job detail, queues, workers, projects, media and storage pages.
- [ ] Implement provider, model, pricing, routing, spend limit and test-generation pages.
- [ ] Implement retry, cancel, refund and quarantine actions with confirmation flows.
- [ ] Implement system status, incident and maintenance pages.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Financial administration

- [ ] Implement plans, subscriptions, credit packs, ledger, payments, refunds, invoices, reconciliation and margin dashboards.
- [ ] Implement exportable reports and filtered views.
- [ ] Implement gateway health and webhook inspection.
- [ ] Implement least-privilege approval for high-value refunds and manual adjustments.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Moderation and support

- [ ] Implement prompt, upload and output moderation queues.
- [ ] Implement abuse reports, appeals, copyright requests and consent records.
- [ ] Implement support tickets, macros, attachments, SLA status and escalation.
- [ ] Link tickets to user, project, job, payment and audit records.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 CMS, SEO and marketing operations

- [ ] Implement pages, blog, FAQs, changelog, announcements, templates, SEO metadata, redirects and sitemap controls.
- [ ] Implement coupons, referrals, affiliates, campaigns, banners and notification management.
- [ ] Implement analytics and growth dashboards.
- [ ] Implement feature flags and controlled rollouts.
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

- [ ] Test admin permission matrix for every page and sensitive action.
- [ ] Test audit logging completeness and immutability.
- [ ] Test refund, manual-credit, provider-key and user-ban approval flows.
- [ ] Test moderation queue assignment, decision, appeal and evidence preservation.
- [ ] Test CMS preview/publish/unpublish and SEO metadata output.
- [ ] Run visual regression and accessibility tests across all generated admin pages.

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
