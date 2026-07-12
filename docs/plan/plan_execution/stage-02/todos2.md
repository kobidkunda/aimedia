# Stage 2 Todos: Infrastructure, Docker Compose and Development Environment

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan2.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Docker Compose infrastructure

- [x] Create a dedicated infrastructure/compose.yaml with PostgreSQL, Redis, MinIO, MinIO initialization, Mailpit and optional Adminer profiles.
- [x] Use one container per service, health checks, restart policies, named volumes and a private bridge network.
- [x] Bind service ports to localhost by default and provide an explicit opt-in LAN binding mode.
- [x] Pin image versions; do not use unreviewed latest tags in production.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Persistent storage and backup layout

- [x] Use Docker named volumes on a Linux filesystem for database and Redis data.
- [x] Define MinIO buckets for uploads, generated files, thumbnails, invoices and temporary files.
- [x] Create backup directories, retention rules and off-site copy procedures.
- [x] Document safe reset commands and prominently warn against volume deletion in normal workflows.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Service configuration

- [x] Configure PostgreSQL database, application role, migration role, backup role and least-privilege access.
- [x] Configure Redis authentication, append-only persistence, memory limits, noeviction policy for queues and protected networking.
- [x] Configure MinIO credentials, lifecycle policies, CORS and bucket initialization.
- [x] Configure Mailpit for local SMTP testing only.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Developer access and VM networking

- [x] Document SSH access to the development VM/container host.
- [x] Document how macOS, the VM and other LAN computers access published ports.
- [x] Define a stable local DNS or hosts-file strategy for development URLs.
- [x] Define firewall rules so database, Redis and MinIO are never exposed publicly.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Infrastructure operations

- [x] Create start, stop, restart, status, logs, health-check, backup, restore and reset scripts.
- [x] Create a generated application environment file containing connection URLs without committing secrets.
- [x] Add disk-space, volume and service-health checks.
- [x] Create a disaster test that restores PostgreSQL and a sample MinIO object set into a clean environment.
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

- [x] Run docker compose config and ensure the configuration is valid.
- [x] Start the stack from a clean machine and verify every health check.
- [x] Connect to PostgreSQL, Redis, MinIO and Mailpit from the host application environment.
- [x] Restart each container independently and verify data persistence.
- [x] Execute backup and restore drills with checksums and record restoration time.
- [x] Confirm LAN access works only on explicitly published ports and public exposure is blocked.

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
