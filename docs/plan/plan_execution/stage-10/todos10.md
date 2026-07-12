# Stage 10 Todos: Quality, Security, Observability, Deployment and Production Launch

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan10.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Test completion and quality gates

- [ ] Complete unit, integration, contract, end-to-end, visual, accessibility, performance, load and recovery tests.
- [ ] Enforce coverage thresholds for critical financial, authorization and provider code.
- [ ] Create a release-blocking defect severity policy.
- [ ] Create a traceability report linking requirements to tests and evidence.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Security hardening

- [ ] Run dependency, secret, container and static analysis scans.
- [ ] Perform threat modeling for auth, billing, uploads, providers, webhooks, SSRF, IDOR, prompt abuse and admin actions.
- [ ] Perform penetration testing of staging.
- [ ] Validate data retention, deletion, consent, privacy and legal pages.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Observability and operations

- [ ] Implement structured logs, metrics, traces, dashboards and alerting.
- [ ] Create service-level indicators for availability, queue delay, job success, provider latency, payment success, media errors and storage growth.
- [ ] Create runbooks for provider outage, stuck queue, payment mismatch, storage full, database recovery and security incident.
- [ ] Create on-call ownership and escalation paths.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Deployment

- [ ] Build pinned multi-stage OCI images for web and workers.
- [ ] Create staging and production Compose or orchestrator definitions with health checks and resource limits.
- [ ] Run database migrations as controlled deployment steps.
- [ ] Implement rollback for application images, configuration and database changes.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 Launch and post-launch

- [ ] Run staging acceptance, production smoke test and limited beta rollout.
- [ ] Enable models and paid plans gradually using feature flags.
- [ ] Monitor costs, margins, failure rates and support volume daily during launch.
- [ ] Complete post-launch review, defect triage and roadmap update.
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

- [ ] Run complete CI pipeline from a clean checkout.
- [ ] Run production-like load tests for signup, uploads, generation submission, polling, webhooks and exports.
- [ ] Run security testing for authentication bypass, IDOR, SSRF, webhook forgery, file upload abuse and rate-limit bypass.
- [ ] Run full backup restoration and disaster-recovery exercise.
- [ ] Run deployment and rollback rehearsal in staging.
- [ ] Run production smoke tests with real low-cost provider and payment test transactions.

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
