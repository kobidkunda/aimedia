# Test plan

## Unit
- config validation
- Stage 1 governance and traceability
- dependency boundary fixtures
- secret encryption/decryption
- prompt moderation
- provider request validation
- credit ledger math

## Integration
- PostgreSQL migrations
- Redis enqueue/worker lifecycle
- S3 signed URL/object flow
- invoice PDF render/upload

## Contract
- provider adapter input/output schema
- webhook payload verification
- API error schema
- requirement-to-stage traceability mapping

## End-to-end
- create project
- enqueue generation
- spend credits
- complete/refund job
- upload asset
- export invoice

Coverage gate target: 80% statements for packages. UI coverage skipped.

## Stage 1 Commands

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```
