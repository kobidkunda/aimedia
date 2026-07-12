# Stage 2: Infrastructure, Docker Compose and Development Environment

## 1. Stage objective

Provide a reproducible infrastructure-only environment for PostgreSQL, Redis, MinIO, Mailpit and operational tooling without embedding application code.

## 2. Entry criteria

- Stage 1 architecture baseline
- Linux VM or Docker-compatible host
- External SSD path and backup destination
- Ports approved for local and LAN access

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Docker Compose infrastructure

1. Create a dedicated infrastructure/compose.yaml with PostgreSQL, Redis, MinIO, MinIO initialization, Mailpit and optional Adminer profiles.
2. Use one container per service, health checks, restart policies, named volumes and a private bridge network.
3. Bind service ports to localhost by default and provide an explicit opt-in LAN binding mode.
4. Pin image versions; do not use unreviewed latest tags in production.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Persistent storage and backup layout

1. Use Docker named volumes on a Linux filesystem for database and Redis data.
2. Define MinIO buckets for uploads, generated files, thumbnails, invoices and temporary files.
3. Create backup directories, retention rules and off-site copy procedures.
4. Document safe reset commands and prominently warn against volume deletion in normal workflows.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Service configuration

1. Configure PostgreSQL database, application role, migration role, backup role and least-privilege access.
2. Configure Redis authentication, append-only persistence, memory limits, noeviction policy for queues and protected networking.
3. Configure MinIO credentials, lifecycle policies, CORS and bucket initialization.
4. Configure Mailpit for local SMTP testing only.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Developer access and VM networking

1. Document SSH access to the development VM/container host.
2. Document how macOS, the VM and other LAN computers access published ports.
3. Define a stable local DNS or hosts-file strategy for development URLs.
4. Define firewall rules so database, Redis and MinIO are never exposed publicly.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Infrastructure operations

1. Create start, stop, restart, status, logs, health-check, backup, restore and reset scripts.
2. Create a generated application environment file containing connection URLs without committing secrets.
3. Add disk-space, volume and service-health checks.
4. Create a disaster test that restores PostgreSQL and a sample MinIO object set into a clean environment.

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

- Run docker compose config and ensure the configuration is valid.
- Start the stack from a clean machine and verify every health check.
- Connect to PostgreSQL, Redis, MinIO and Mailpit from the host application environment.
- Restart each container independently and verify data persistence.
- Execute backup and restore drills with checksums and record restoration time.
- Confirm LAN access works only on explicitly published ports and public exposure is blocked.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Pinned compose.yaml
- Infrastructure .env.example
- Lifecycle scripts
- Backup and restore scripts
- Service health report
- Network access guide
- Recovery drill evidence

## 8. Acceptance criteria

- Every todo in `todos2.md` is checked or explicitly deferred with an approved issue.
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

- **Running PostgreSQL data directly on exFAT** — record a concrete mitigation, owner and trigger during stage planning.
- **Exposing Redis or PostgreSQL to the internet** — record a concrete mitigation, owner and trigger during stage planning.
- **Unpinned images** — record a concrete mitigation, owner and trigger during stage planning.
- **Backups that have never been restored** — record a concrete mitigation, owner and trigger during stage planning.
- **Port collisions and unclear LAN binding** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
