# Stage 01: Security and financial correctness

## Objective

Fix provider exposure, authorization, job state, credit reservation, and idempotency before more feature work.

## Work packages

1. Remove customer provider settings and protect inventory.
2. Implement SSRF-safe admin provider management.
3. Implement serialized credit account/reservation state machine.
4. Enforce job idempotency and state transitions.
5. Add concurrency and privilege tests.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
