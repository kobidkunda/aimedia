# Delivery Workflow

## Branches and Commits

- Branches use `codex/<stage-or-feature-name>` unless the release owner chooses a hotfix branch.
- Commits use concise imperative messages, for example `Add stage 1 governance baseline`.
- Milestones should be small enough to review independently and must include validation evidence.

## Pull Requests

Each pull request must include:

- Linked implementation issue.
- Stage and requirement IDs.
- Test commands and results.
- Security, logging, failure handling and rollback notes.
- Screenshots or recordings for user-visible or admin-visible behavior.

## Stage Gates

Stages advance only after:

- Every checklist item is complete or explicitly deferred with an approved dated issue.
- Lint, type-check, unit, integration, contract and relevant E2E checks pass.
- No Critical or High defect remains open.
- Medium defects have an owner, deadline and accepted risk.
- Stage owner, independent reviewer and next-stage owner sign off.

## Release Train and Hotfix Path

- Release candidates are cut from the stage-complete branch with a dated tag.
- Hotfixes require a production-change issue, rollback plan and smoke-test evidence.
- Rollbacks must preserve PostgreSQL/MinIO authoritative data and avoid Redis-only recovery assumptions.
