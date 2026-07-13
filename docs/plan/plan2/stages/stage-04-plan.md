# Stage 04: Mock provider

## Objective

Containerize and expand deterministic mock capabilities and failure injection.

## Work packages

1. Add Dockerfile/health/internal auth.
2. Implement image/video/background/watermark capabilities.
3. Add deterministic fixtures and test-only failures.
4. Add shared contract tests and safe model catalog.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
