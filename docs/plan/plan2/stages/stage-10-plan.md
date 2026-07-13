# Stage 10: OpenCut editor spike

## Objective

Prove an isolated, pinned editor adapter without changing core package assumptions.

## Work packages

1. Pin upstream and preserve license/SBOM.
2. Create EditorAdapter and session token boundary.
3. Load/save a versioned project document using core APIs only.
4. Decide go/no-go for later editor release.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
