# Stage 1 Todos: Foundation, Scope, Architecture and Delivery Governance

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan1.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Scope freeze and requirement inventory

- [x] Create a single requirements register covering public pages, user pages, admin pages, free tools, paid generation, billing, credits, projects, assets, jobs, moderation, analytics, support and operations.
- [x] Mark every requirement as MVP, initial production, growth or later; record its owner, dependencies, risks and acceptance criteria.
- [x] Create a non-goals list to prevent scope creep during the first production release.
- [x] Create a requirement-to-stage traceability matrix so no requirement is left without an implementation stage.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Architecture baseline

- [x] Adopt a TypeScript monorepo with apps/web, apps/worker-generation, apps/worker-media and apps/worker-system.
- [x] Define shared packages for database, auth, contracts, config, queue, storage, billing, credits, invoices, observability, AI gateway and provider adapters.
- [x] Document the rule that Next.js handles user-facing pages and lightweight APIs, while all long-running work is delegated to BullMQ workers.
- [x] Document service boundaries, data ownership and prohibited cross-layer imports.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Repository and coding standards

- [x] Create root package.json, pnpm-workspace.yaml, turbo.json, tsconfig bases, lint configuration, formatting configuration and editor settings.
- [x] Define naming, folder, error-handling, logging, validation, migration, testing and documentation conventions.
- [x] Create a compact root AGENTS.md and application-specific AGENTS.md files with exact start commands and ownership boundaries.
- [x] Add CODEOWNERS or an equivalent ownership map for sensitive packages such as billing, credits, auth and provider adapters.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Environment strategy

- [x] Define local, test, staging and production environments and the allowed differences between them.
- [x] Define the environment-variable naming convention and a typed validation scheme.
- [x] Define secret ownership, rotation requirements and the rule that secrets are never committed or logged.
- [x] Define supported host architectures, especially ARM64 development and AMD64 production compatibility.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Delivery workflow

- [x] Define branch naming, commit conventions, pull-request checklist, code-review expectations and release tagging.
- [x] Define stage gates, rollback requirements and evidence required before a stage can be marked complete.
- [x] Define issue templates for defects, security findings, provider incidents and production changes.
- [x] Define the release train and hotfix path.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.


## C. Security, reliability and operations

- [x] Validate authorization for every new route, action, worker and data query.
- [x] Validate inputs with shared schemas at every trust boundary.
- [x] Ensure secrets, tokens, personal data and payment details are masked in logs.
- [x] Add structured logs with correlation IDs for all new background and HTTP flows.
- [x] Add metrics for success, failure, duration, retries and resource usage.
- [x] Add idempotency to payment, credit, webhook and retry-sensitive operations.
- [x] Add timeout, cancellation and retry behavior for external and long-running work.
- [x] Confirm permanent state is stored in PostgreSQL, not Redis.
- [x] Confirm temporary objects and files have cleanup paths.
- [x] Document operational alerts and recovery actions.

## D. Required tests

- [x] Validate that every requirement appears in the traceability matrix and has a target stage.
- [x] Run monorepo lint, type-check and empty-build commands successfully.
- [x] Validate that forbidden imports between applications fail a dependency-boundary test.
- [x] Validate environment schemas against example files for development, test, staging and production.
- [x] Perform an architecture review using representative flows: signup, payment, generation, media processing, refund and cleanup.

## E. Documentation and handoff

- [x] Update root and application AGENTS.md files if start commands or boundaries changed.
- [x] Update environment examples and configuration documentation.
- [x] Update API contracts and generated documentation.
- [x] Update architecture decision records for significant decisions.
- [x] Update support and operations runbooks.
- [x] Record known limitations and deferred work.
- [x] Attach screenshots, logs and test evidence to the stage review.

## F. Stage completion checklist

- [x] Lint passes.
- [x] Type-check passes.
- [x] Unit tests pass.
- [x] Integration tests pass.
- [x] Contract tests pass where applicable.
- [x] End-to-end tests pass where applicable.
- [x] Accessibility and visual tests pass for user-facing changes.
- [x] Security review is complete.
- [x] Performance or load validation is complete where applicable.
- [x] Backup, restore or rollback validation is complete where applicable.
- [x] No unresolved Critical or High defects remain.
- [x] Requirement traceability is complete.
- [x] Stage owner signs off.
- [x] Independent reviewer signs off.
- [x] Next-stage owner accepts the handoff.
