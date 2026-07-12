# Stage 3 Todos: Database, Domain Model, Authentication and Authorization

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan3.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Domain model

- [x] Design entities for users, accounts, sessions, verification tokens, workspaces, members, roles, permissions, invitations and consent records.
- [x] Design product entities for projects, assets, folders, collections, brand kits, products, characters, voices, templates and versions. — `acaaa8f`
- [x] Design operational entities for providers, models, model capabilities, pricing rules, jobs, attempts, queue events and provider webhooks. — `acaaa8f`
- [x] Design financial entities for plans, subscriptions, credit grants, immutable credit ledger, reservations, payments, refunds, invoices and credit notes. — `acaaa8f`
- [x] Design governance entities for moderation cases, abuse reports, support tickets, audit logs, policy versions and acceptance records. — `acaaa8f`
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream. — `acaaa8f`
- [x] Complete code review and resolve all findings. — independent schema review approved after three rounds, `acaaa8f`

## B.2 Schema quality and migrations

- [x] Create normalized schema definitions with explicit foreign keys, unique constraints, checks, enums and lifecycle timestamps. — `acaaa8f`
- [x] Add indexes for all expected filters, ownership checks, queue lookups, billing reconciliation and reporting queries. — `acaaa8f`
- [x] Define soft-delete versus hard-delete rules per entity. — `acaaa8f`
- [x] Create forward and rollback migration procedures and seed data for development. — `acaaa8f`
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream. — `acaaa8f`
- [x] Complete code review and resolve all findings. — independent schema review approved after three rounds, `acaaa8f`

## B.3 Authentication

- [ ] Implement email/password and supported social login through Better Auth or the selected auth layer.
- [ ] Implement email verification, password reset, session revocation, device/session listing and optional two-factor authentication.
- [ ] Apply secure cookie, CSRF, origin, redirect and session-expiry rules.
- [ ] Add login throttling, suspicious-device checks and audit events.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Authorization and tenancy

- [x] Implement workspace-scoped authorization and role-based access controls. — `e07fcb6`, `63f35ae`
- [x] Define owner, admin, editor, reviewer, viewer and billing-manager capabilities. — clean 6-role drill, `e07fcb6`
- [x] Create reusable authorization guards that can be called from Route Handlers and workers. — `364aaf5`, `78df3ef`, `e9ae377`
- [ ] Prevent insecure direct object references through ownership checks at every data boundary. — representative project/asset/job and web-route boundaries are tested (`364aaf5`, `131df11`, `8790f34`); broad independent call-site review remains pending
- [x] Add unit and integration tests for this workstream. — 18 files/134 tests pass; focused authorization test 12/12
- [x] Add failure-state, permission and recovery tests for this workstream. — `2fae87e`, `131df11`, `d00b8c9`
- [x] Update documentation and runbooks for this workstream. — `docs/operations/workspace-authorization.md`
- [ ] Complete code review and resolve all findings.

## B.5 Auditability and privacy

- [ ] Create immutable audit events for admin impersonation, role changes, credit changes, refunds, provider configuration and security actions.
- [ ] Define personal-data export and deletion workflows.
- [ ] Define data-retention flags and legal-hold behavior.
- [ ] Mask secrets, access tokens and sensitive personal data in logs.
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
- [x] Confirm permanent state is stored in PostgreSQL, not Redis.
- [ ] Confirm temporary objects and files have cleanup paths.
- [ ] Document operational alerts and recovery actions.

## D. Required tests

- [ ] Run migration up/down tests against a clean PostgreSQL instance.
- [x] Run schema constraint tests for duplicate users, invalid balances, invalid status transitions and orphaned records. — 81-test suite pass, `acaaa8f`
- [ ] Run authentication tests for signup, verification, login, logout, reset, session expiry and revocation.
- [ ] Run authorization matrix tests for every role across projects, assets, billing, members and admin actions. — exact seeded grants and representative resource/API behavior are verified, but the full role-by-action cross-product is not tested
- [x] Run tenant-isolation tests proving one workspace cannot read or mutate another workspace. — `stage3-authorization.test.ts`, `routes.test.ts`
- [x] Run query-plan checks for high-volume tables and required indexes. — `stage3-schema.test.ts`, `acaaa8f`

## E. Documentation and handoff

- [x] Update root and application AGENTS.md files if start commands or boundaries changed.
- [x] Update environment examples and configuration documentation.
- [ ] Update API contracts and generated documentation.
- [ ] Update architecture decision records for significant decisions.
- [ ] Update support and operations runbooks.
- [ ] Record known limitations and deferred work.
- [ ] Attach screenshots, logs and test evidence to the stage review.

## F. Stage completion checklist

- [x] Lint passes.
- [x] Type-check passes.
- [x] Unit tests pass.
- [x] Integration tests pass.
- [x] Contract tests pass where applicable.
- [ ] End-to-end tests pass where applicable.
- [ ] Accessibility and visual tests pass for user-facing changes.
- [ ] Security review is complete.
- [ ] Performance or load validation is complete where applicable.
- [x] Backup, restore or rollback validation is complete where applicable. — destructive ten-migration restore drill passed, `acaaa8f`
- [ ] No unresolved Critical or High defects remain.
- [ ] Requirement traceability is complete.
- [ ] Stage owner signs off.
- [ ] Independent reviewer signs off.
- [ ] Next-stage owner accepts the handoff.
