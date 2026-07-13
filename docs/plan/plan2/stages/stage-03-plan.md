# Stage 03: Uploads and assets

## Objective

Build real MinIO upload, validation, metadata, preview, version, and deletion lifecycle.

## Work packages

1. Implement upload init/direct PUT/complete.
2. Add sniffing/checksum/metadata/thumbnail/promotion.
3. Implement asset detail/search/folders/tags/versions/download.
4. Add quota and object reconciliation.

## Required evidence

- linked code/migration changes;
- relevant unit/integration/contract/browser tests;
- updated traceability and runbook;
- no regression in financial/storage/authorization invariants;
- production-like staging evidence where applicable.

## Exit criterion

All stage TODOs are complete, tests are green, and the next stage can begin without relying on a hidden manual workaround.
