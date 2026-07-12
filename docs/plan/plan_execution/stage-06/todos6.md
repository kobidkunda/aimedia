# Stage 6 Todos: Credits, Plans, Payments, Subscriptions and Invoices

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan6.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Credit ledger

- [x] Implement immutable credit transactions for purchase, grant, reservation, release, deduction, refund, expiry and manual adjustment.
- [x] Never update balances without writing a ledger entry inside the same database transaction.
- [x] Implement balance snapshots for efficient reads while treating the ledger as authoritative.
- [x] Implement idempotency keys for all payment and job-related credit changes.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Plans and entitlements

- [x] Implement Free, Creator, Pro, Agency and configurable future plans.
- [x] Implement included credits, storage, project, export, model, team and queue-priority entitlements.
- [x] Implement monthly and annual billing, trial eligibility, carry-over policy and plan changes.
- [x] Implement feature checks in backend services, not only in UI.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Payment gateways

- [x] Integrate Razorpay or Cashfree for India and optionally Stripe for international payments.
- [x] Implement order/session creation, signature verification, webhook handling, reconciliation and duplicate-event protection.
- [x] Implement failed-payment recovery and subscription dunning.
- [x] Never grant credits based only on browser redirects.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Refunds and disputes

- [x] Implement full and partial refunds, credit reversal, refund state machine and administrator permissions.
- [x] Implement failed-generation automatic credit refunds separately from payment refunds.
- [x] Implement chargeback/dispute flags and account-risk actions.
- [x] Preserve complete financial audit history.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Invoices

- [x] Generate plain PDF invoices with company details, invoice number, customer details, line items, tax, payment reference and status.
- [x] Implement invoice numbering, financial-year behavior, credit notes and cancellation status.
- [x] Store invoice PDFs in object storage and expose controlled downloads.
- [x] Implement resend and user invoice history.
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

- [x] Run double-entry-style invariants proving credit totals never drift.
- [x] Test concurrent reservations and prevent negative balances.
- [x] Test gateway success, failure, delayed webhook, duplicate webhook and signature failure.
- [x] Test subscription upgrade, downgrade, renewal, cancellation, expiry and dunning.
- [x] Test invoice totals, tax rounding, numbering and PDF rendering.
- [x] Run reconciliation tests matching gateway events to internal payments and ledger entries.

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
