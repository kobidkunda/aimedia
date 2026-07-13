# Stage 11: Extended product modules

## Objective

Plan and implement audio, ads, publishing, API/MCP only behind independent gates.

## Work packages

1. Create capability and domain contracts.
2. Reuse common job/assets/billing/security services.
3. Keep modules hidden until complete E2E/security tests.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
