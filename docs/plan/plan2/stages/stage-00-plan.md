# Stage 00: Release contract and baseline

## Objective

Freeze released scope, establish reproducible CI/build/test/container baseline, and hide incomplete controls.

## Work packages

1. Create feature manifest and assign release states.
2. Remove or hide placeholder routes/controls and unrelated product copy.
3. Run frozen install, Prisma validation, lint, boundaries, typecheck, tests, builds, migrations, and container smoke.
4. Publish baseline failure ledger and owners.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
