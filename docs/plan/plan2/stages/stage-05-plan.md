# Stage 05: Job orchestration and ingestion

## Objective

Make every asynchronous success durable, charged once, cancellable, retryable, and observable.

## Work packages

1. Add JobAttempt, deadlines, progress, cancellation, retry/dead letter.
2. Implement streaming output validation and storage.
3. Create output assets/lineage and settle after commit.
4. Add reconciliation and notifications.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
