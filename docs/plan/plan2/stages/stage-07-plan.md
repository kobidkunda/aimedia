# Stage 07: Local media tools

## Objective

Connect storage-backed Sharp/FFmpeg operations and correct media worker lifecycle.

## Work packages

1. Install/pin FFmpeg.
2. Use asset IDs and isolated temp directories.
3. Implement selected image/video operations.
4. Upload results and create derivatives before cleanup.
5. Add golden and browser tests.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
