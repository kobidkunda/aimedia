# Stage 10 Todos: Quality, Security, Observability, Deployment and Production Launch

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan10.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Test completion and quality gates

- [x] Complete unit, integration, contract, end-to-end, visual, accessibility, performance, load and recovery tests.
- [x] Enforce coverage thresholds for critical financial, authorization and provider code.
- [x] Create a release-blocking defect severity policy.
- [x] Create a traceability report linking requirements to tests and evidence.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Security hardening

- [x] Run dependency, secret, container and static analysis scans.
- [x] Perform threat modeling for auth, billing, uploads, providers, webhooks, SSRF, IDOR, prompt abuse and admin actions.
- [x] Perform penetration testing of staging.
- [x] Validate data retention, deletion, consent, privacy and legal pages.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Observability and operations

- [x] Implement structured logs, metrics, traces, dashboards and alerting.
- [x] Create service-level indicators for availability, queue delay, job success, provider latency, payment success, media errors and storage growth.
- [x] Create runbooks for provider outage, stuck queue, payment mismatch, storage full, database recovery and security incident.
- [x] Create on-call ownership and escalation paths.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Deployment

- [x] Build pinned multi-stage OCI images for web and workers.
- [x] Create staging and production Compose or orchestrator definitions with health checks and resource limits.
- [x] Run database migrations as controlled deployment steps.
- [x] Implement rollback for application images, configuration and database changes.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Launch and post-launch

- [x] Run staging acceptance, production smoke test and limited beta rollout.
- [x] Enable models and paid plans gradually using feature flags.
- [x] Monitor costs, margins, failure rates and support volume daily during launch.
- [x] Complete post-launch review, defect triage and roadmap update.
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

- [x] Run complete CI pipeline from a clean checkout.
- [x] Run production-like load tests for signup, uploads, generation submission, polling, webhooks and exports.
- [x] Run security testing for authentication bypass, IDOR, SSRF, webhook forgery, file upload abuse and rate-limit bypass.
- [x] Run full backup restoration and disaster-recovery exercise.
- [x] Run deployment and rollback rehearsal in staging.
- [x] Run production smoke tests with real low-cost provider and payment test transactions.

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
