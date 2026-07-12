# Stage 9: Admin Platform, Moderation, Support, CMS and Operational Control

## 1. Stage objective

Give authorized staff complete operational control over users, providers, models, jobs, billing, moderation, support, content and infrastructure.

## 2. Entry criteria

- All core backend services
- Admin permission matrix
- Generated admin UI references
- Audit logging

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Admin shell and permissions

1. Implement admin navigation, role-based route guards and action-level permission checks.
2. Implement read-only views for auditors and limited actions for support, billing, moderation and operations roles.
3. Log every sensitive admin action with before/after values.
4. Require explicit reason for impersonation, bans, manual credits and refunds.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Operations pages

1. Implement dashboard, live operations, users, user detail, jobs, job detail, queues, workers, projects, media and storage pages.
2. Implement provider, model, pricing, routing, spend limit and test-generation pages.
3. Implement retry, cancel, refund and quarantine actions with confirmation flows.
4. Implement system status, incident and maintenance pages.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Financial administration

1. Implement plans, subscriptions, credit packs, ledger, payments, refunds, invoices, reconciliation and margin dashboards.
2. Implement exportable reports and filtered views.
3. Implement gateway health and webhook inspection.
4. Implement least-privilege approval for high-value refunds and manual adjustments.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Moderation and support

1. Implement prompt, upload and output moderation queues.
2. Implement abuse reports, appeals, copyright requests and consent records.
3. Implement support tickets, macros, attachments, SLA status and escalation.
4. Link tickets to user, project, job, payment and audit records.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 CMS, SEO and marketing operations

1. Implement pages, blog, FAQs, changelog, announcements, templates, SEO metadata, redirects and sitemap controls.
2. Implement coupons, referrals, affiliates, campaigns, banners and notification management.
3. Implement analytics and growth dashboards.
4. Implement feature flags and controlled rollouts.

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

- Test admin permission matrix for every page and sensitive action.
- Test audit logging completeness and immutability.
- Test refund, manual-credit, provider-key and user-ban approval flows.
- Test moderation queue assignment, decision, appeal and evidence preservation.
- Test CMS preview/publish/unpublish and SEO metadata output.
- Run visual regression and accessibility tests across all generated admin pages.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Admin application suite
- Operational dashboards
- Financial administration
- Moderation console
- Support console
- CMS and SEO tools
- Marketing operations
- Admin audit test suite

## 8. Acceptance criteria

- Every todo in `todos9.md` is checked or explicitly deferred with an approved issue.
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

- **Overpowered support accounts** — record a concrete mitigation, owner and trigger during stage planning.
- **Sensitive data displayed in logs** — record a concrete mitigation, owner and trigger during stage planning.
- **Admin actions without reasons** — record a concrete mitigation, owner and trigger during stage planning.
- **Unsafe provider-key handling** — record a concrete mitigation, owner and trigger during stage planning.
- **Publishing invalid SEO or legal content** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
