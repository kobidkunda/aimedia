# Stage 09: Admin and operations

## Objective

Enable safe operation without direct DB intervention.

## Work packages

1. Complete user/workspace/provider/model/job/billing/support admin.
2. Add storage/queue/worker/provider/backup health.
3. Add audit export and feature flags.
4. Add alerts and runbooks.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
