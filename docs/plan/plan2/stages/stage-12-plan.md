# Stage 12: Production hardening and launch

## Objective

Prove staging, security, performance, accessibility, backup, rollback, and release gates.

## Work packages

1. Run complete test matrix.
2. Run backup restore and deploy rollback drills.
3. Run load/resilience/security/accessibility reviews.
4. Obtain evidence-based go/no-go.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
