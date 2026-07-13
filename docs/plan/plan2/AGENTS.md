# AGENTS.md — AI Media Production Completion

## Mission

Complete the repository according to this package. Mock only AI provider outputs. Everything else must be real, persistent, authorized, testable, observable, and recoverable.

## Read first

1. `00-START-HERE.md`
2. `01-FINAL-GAP-AUDIT.md`
3. `03-TARGET-ARCHITECTURE.md`
4. `12-MASTER-TODOS.md`
5. the current stage plan/TODO

## Non-negotiable rules

- Never expose provider credentials/base URLs to normal users.
- Browser never calls mock/provider directly; use platform Job API.
- Never mark a job successful before durable asset commit.
- Never debit twice; use reservation state machine.
- Never trust client filesystem paths, MIME, project/workspace IDs, costs, or statuses.
- Never add duplicate Prisma domain models that already exist.
- Never expose unfinished routes or dead controls.
- Every database change has migration and tests.
- Every sensitive action has capability check and audit.
- Every asynchronous handler is idempotent.
- Preserve user-owned source assets and lineage.
- OpenCut remains isolated behind `EditorAdapter`; no direct core DB/storage access.

## Execution pattern

For each task:

1. inspect current code and relevant tests;
2. update requirement/traceability if behavior changes;
3. add or update shared contract/schema;
4. add migration where required;
5. implement domain service before route/UI;
6. add unit/integration/contract tests;
7. implement UI states and browser test;
8. update metrics/log/audit/runbook;
9. run lint, boundaries, typecheck, tests, build, and relevant container smoke;
10. mark task complete only with evidence.

## Prohibited shortcuts

- returning original media as “removed” result;
- storing external fixture URL as final asset;
- directly editing ledger balance without locked transaction and ledger/reservation record;
- generic arbitrary status update APIs;
- `as any` for user-supplied enums/status;
- direct source package modification in `node_modules`;
- relying on a document that says “verified” instead of current CI.
