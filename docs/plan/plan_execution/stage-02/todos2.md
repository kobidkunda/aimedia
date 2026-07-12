# Stage 2 Todos: Infrastructure, Docker Compose and Development Environment

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan2.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Docker Compose infrastructure

- [ ] Create a dedicated infrastructure/compose.yaml with PostgreSQL, Redis, MinIO, MinIO initialization, Mailpit and optional Adminer profiles.
- [ ] Use one container per service, health checks, restart policies, named volumes and a private bridge network.
- [ ] Bind service ports to localhost by default and provide an explicit opt-in LAN binding mode.
- [ ] Pin image versions; do not use unreviewed latest tags in production.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Persistent storage and backup layout

- [ ] Use Docker named volumes on a Linux filesystem for database and Redis data.
- [ ] Define MinIO buckets for uploads, generated files, thumbnails, invoices and temporary files.
- [ ] Create backup directories, retention rules and off-site copy procedures.
- [ ] Document safe reset commands and prominently warn against volume deletion in normal workflows.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Service configuration

- [ ] Configure PostgreSQL database, application role, migration role, backup role and least-privilege access.
- [ ] Configure Redis authentication, append-only persistence, memory limits, noeviction policy for queues and protected networking.
- [ ] Configure MinIO credentials, lifecycle policies, CORS and bucket initialization.
- [ ] Configure Mailpit for local SMTP testing only.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Developer access and VM networking

- [ ] Document SSH access to the development VM/container host.
- [ ] Document how macOS, the VM and other LAN computers access published ports.
- [ ] Define a stable local DNS or hosts-file strategy for development URLs.
- [ ] Define firewall rules so database, Redis and MinIO are never exposed publicly.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 Infrastructure operations

- [ ] Create start, stop, restart, status, logs, health-check, backup, restore and reset scripts.
- [ ] Create a generated application environment file containing connection URLs without committing secrets.
- [ ] Add disk-space, volume and service-health checks.
- [ ] Create a disaster test that restores PostgreSQL and a sample MinIO object set into a clean environment.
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

- [ ] Run docker compose config and ensure the configuration is valid.
- [ ] Start the stack from a clean machine and verify every health check.
- [ ] Connect to PostgreSQL, Redis, MinIO and Mailpit from the host application environment.
- [ ] Restart each container independently and verify data persistence.
- [ ] Execute backup and restore drills with checksums and record restoration time.
- [ ] Confirm LAN access works only on explicitly published ports and public exposure is blocked.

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
