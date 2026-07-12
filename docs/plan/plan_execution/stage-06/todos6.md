# Stage 6 Todos: Credits, Plans, Payments, Subscriptions and Invoices

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan6.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Credit ledger

- [ ] Implement immutable credit transactions for purchase, grant, reservation, release, deduction, refund, expiry and manual adjustment.
- [ ] Never update balances without writing a ledger entry inside the same database transaction.
- [ ] Implement balance snapshots for efficient reads while treating the ledger as authoritative.
- [ ] Implement idempotency keys for all payment and job-related credit changes.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Plans and entitlements

- [ ] Implement Free, Creator, Pro, Agency and configurable future plans.
- [ ] Implement included credits, storage, project, export, model, team and queue-priority entitlements.
- [ ] Implement monthly and annual billing, trial eligibility, carry-over policy and plan changes.
- [ ] Implement feature checks in backend services, not only in UI.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Payment gateways

- [ ] Integrate Razorpay or Cashfree for India and optionally Stripe for international payments.
- [ ] Implement order/session creation, signature verification, webhook handling, reconciliation and duplicate-event protection.
- [ ] Implement failed-payment recovery and subscription dunning.
- [ ] Never grant credits based only on browser redirects.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Refunds and disputes

- [ ] Implement full and partial refunds, credit reversal, refund state machine and administrator permissions.
- [ ] Implement failed-generation automatic credit refunds separately from payment refunds.
- [ ] Implement chargeback/dispute flags and account-risk actions.
- [ ] Preserve complete financial audit history.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 Invoices

- [ ] Generate plain PDF invoices with company details, invoice number, customer details, line items, tax, payment reference and status.
- [ ] Implement invoice numbering, financial-year behavior, credit notes and cancellation status.
- [ ] Store invoice PDFs in object storage and expose controlled downloads.
- [ ] Implement resend and user invoice history.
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

- [ ] Run double-entry-style invariants proving credit totals never drift.
- [ ] Test concurrent reservations and prevent negative balances.
- [ ] Test gateway success, failure, delayed webhook, duplicate webhook and signature failure.
- [ ] Test subscription upgrade, downgrade, renewal, cancellation, expiry and dunning.
- [ ] Test invoice totals, tax rounding, numbering and PDF rendering.
- [ ] Run reconciliation tests matching gateway events to internal payments and ledger entries.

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
