# Stage 6: Credits, Plans, Payments, Subscriptions and Invoices

## 1. Stage objective

Implement financially correct, auditable monetization with credits, plans, top-ups, payments, refunds, subscriptions and plain PDF invoices.

## 2. Entry criteria

- Stage 3 financial schema
- Payment gateway accounts
- Stage 5 generation cost model
- Tax and invoice requirements

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Credit ledger

1. Implement immutable credit transactions for purchase, grant, reservation, release, deduction, refund, expiry and manual adjustment.
2. Never update balances without writing a ledger entry inside the same database transaction.
3. Implement balance snapshots for efficient reads while treating the ledger as authoritative.
4. Implement idempotency keys for all payment and job-related credit changes.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Plans and entitlements

1. Implement Free, Creator, Pro, Agency and configurable future plans.
2. Implement included credits, storage, project, export, model, team and queue-priority entitlements.
3. Implement monthly and annual billing, trial eligibility, carry-over policy and plan changes.
4. Implement feature checks in backend services, not only in UI.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Payment gateways

1. Integrate Razorpay or Cashfree for India and optionally Stripe for international payments.
2. Implement order/session creation, signature verification, webhook handling, reconciliation and duplicate-event protection.
3. Implement failed-payment recovery and subscription dunning.
4. Never grant credits based only on browser redirects.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Refunds and disputes

1. Implement full and partial refunds, credit reversal, refund state machine and administrator permissions.
2. Implement failed-generation automatic credit refunds separately from payment refunds.
3. Implement chargeback/dispute flags and account-risk actions.
4. Preserve complete financial audit history.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Invoices

1. Generate plain PDF invoices with company details, invoice number, customer details, line items, tax, payment reference and status.
2. Implement invoice numbering, financial-year behavior, credit notes and cancellation status.
3. Store invoice PDFs in object storage and expose controlled downloads.
4. Implement resend and user invoice history.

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

- Run double-entry-style invariants proving credit totals never drift.
- Test concurrent reservations and prevent negative balances.
- Test gateway success, failure, delayed webhook, duplicate webhook and signature failure.
- Test subscription upgrade, downgrade, renewal, cancellation, expiry and dunning.
- Test invoice totals, tax rounding, numbering and PDF rendering.
- Run reconciliation tests matching gateway events to internal payments and ledger entries.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Credit ledger service
- Entitlement service
- Payment integrations
- Subscription engine
- Refund workflows
- Invoice generator
- Reconciliation reports
- Billing admin pages

## 8. Acceptance criteria

- Every todo in `todos6.md` is checked or explicitly deferred with an approved issue.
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

- **Trusting redirect callbacks** — record a concrete mitigation, owner and trigger during stage planning.
- **Floating-point money calculations** — record a concrete mitigation, owner and trigger during stage planning.
- **Non-idempotent webhooks** — record a concrete mitigation, owner and trigger during stage planning.
- **Credits granted before settlement** — record a concrete mitigation, owner and trigger during stage planning.
- **Refunding money without reversing entitlements** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
