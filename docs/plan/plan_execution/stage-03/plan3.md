# Stage 3: Database, Domain Model, Authentication and Authorization

## 1. Stage objective

Create the authoritative data model, migrations, authentication, sessions, workspaces, roles and permission enforcement for every application flow.

## 2. Entry criteria

- Healthy PostgreSQL and Redis
- Approved domain boundaries
- Selected ORM and authentication library
- Security and privacy policies

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Domain model

1. Design entities for users, accounts, sessions, verification tokens, workspaces, members, roles, permissions, invitations and consent records.
2. Design product entities for projects, assets, folders, collections, brand kits, products, characters, voices, templates and versions.
3. Design operational entities for providers, models, model capabilities, pricing rules, jobs, attempts, queue events and provider webhooks.
4. Design financial entities for plans, subscriptions, credit grants, immutable credit ledger, reservations, payments, refunds, invoices and credit notes.
5. Design governance entities for moderation cases, abuse reports, support tickets, audit logs, policy versions and acceptance records.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Schema quality and migrations

1. Create normalized schema definitions with explicit foreign keys, unique constraints, checks, enums and lifecycle timestamps.
2. Add indexes for all expected filters, ownership checks, queue lookups, billing reconciliation and reporting queries.
3. Define soft-delete versus hard-delete rules per entity.
4. Create forward and rollback migration procedures and seed data for development.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Authentication

1. Implement email/password and supported social login through Better Auth or the selected auth layer.
2. Implement email verification, password reset, session revocation, device/session listing and optional two-factor authentication.
3. Apply secure cookie, CSRF, origin, redirect and session-expiry rules.
4. Add login throttling, suspicious-device checks and audit events.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Authorization and tenancy

1. Implement workspace-scoped authorization and role-based access controls.
2. Define owner, admin, editor, reviewer, viewer and billing-manager capabilities.
3. Create reusable authorization guards that can be called from Route Handlers and workers.
4. Prevent insecure direct object references through ownership checks at every data boundary.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Auditability and privacy

1. Create immutable audit events for admin impersonation, role changes, credit changes, refunds, provider configuration and security actions.
2. Define personal-data export and deletion workflows.
3. Define data-retention flags and legal-hold behavior.
4. Mask secrets, access tokens and sensitive personal data in logs.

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

- Run migration up/down tests against a clean PostgreSQL instance.
- Run schema constraint tests for duplicate users, invalid balances, invalid status transitions and orphaned records.
- Run authentication tests for signup, verification, login, logout, reset, session expiry and revocation.
- Run authorization matrix tests for every role across projects, assets, billing, members and admin actions.
- Run tenant-isolation tests proving one workspace cannot read or mutate another workspace.
- Run query-plan checks for high-volume tables and required indexes.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Production schema
- Migration history
- Seed scripts
- Authentication module
- Authorization guards
- Permission matrix
- Audit-event specification
- Data-retention rules

## 8. Acceptance criteria

- Every todo in `todos3.md` is checked or explicitly deferred with an approved issue.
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

- **Mutable credit balances without a ledger** — record a concrete mitigation, owner and trigger during stage planning.
- **Missing tenant filters** — record a concrete mitigation, owner and trigger during stage planning.
- **Role checks only in UI** — record a concrete mitigation, owner and trigger during stage planning.
- **Unsafe admin impersonation** — record a concrete mitigation, owner and trigger during stage planning.
- **Slow queries caused by missing compound indexes** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
