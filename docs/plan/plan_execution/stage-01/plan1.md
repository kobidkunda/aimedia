# Stage 1: Foundation, Scope, Architecture and Delivery Governance

## 1. Stage objective

Turn the product vision into an executable, versioned technical baseline with clear boundaries, ownership, standards, risks and acceptance gates.

## 2. Entry criteria

- Approved business scope and product positioning
- Access to the repository root
- Selected Node.js and pnpm versions
- Agreement that PostgreSQL, Redis and MinIO are the core self-hosted services

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Scope freeze and requirement inventory

1. Create a single requirements register covering public pages, user pages, admin pages, free tools, paid generation, billing, credits, projects, assets, jobs, moderation, analytics, support and operations.
2. Mark every requirement as MVP, initial production, growth or later; record its owner, dependencies, risks and acceptance criteria.
3. Create a non-goals list to prevent scope creep during the first production release.
4. Create a requirement-to-stage traceability matrix so no requirement is left without an implementation stage.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Architecture baseline

1. Adopt a TypeScript monorepo with apps/web, apps/worker-generation, apps/worker-media and apps/worker-system.
2. Define shared packages for database, auth, contracts, config, queue, storage, billing, credits, invoices, observability, AI gateway and provider adapters.
3. Document the rule that Next.js handles user-facing pages and lightweight APIs, while all long-running work is delegated to BullMQ workers.
4. Document service boundaries, data ownership and prohibited cross-layer imports.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Repository and coding standards

1. Create root package.json, pnpm-workspace.yaml, turbo.json, tsconfig bases, lint configuration, formatting configuration and editor settings.
2. Define naming, folder, error-handling, logging, validation, migration, testing and documentation conventions.
3. Create a compact root AGENTS.md and application-specific AGENTS.md files with exact start commands and ownership boundaries.
4. Add CODEOWNERS or an equivalent ownership map for sensitive packages such as billing, credits, auth and provider adapters.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Environment strategy

1. Define local, test, staging and production environments and the allowed differences between them.
2. Define the environment-variable naming convention and a typed validation scheme.
3. Define secret ownership, rotation requirements and the rule that secrets are never committed or logged.
4. Define supported host architectures, especially ARM64 development and AMD64 production compatibility.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Delivery workflow

1. Define branch naming, commit conventions, pull-request checklist, code-review expectations and release tagging.
2. Define stage gates, rollback requirements and evidence required before a stage can be marked complete.
3. Define issue templates for defects, security findings, provider incidents and production changes.
4. Define the release train and hotfix path.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.


## 5. Cross-cutting execution sequence

1. Confirm the entry criteria and stage owner.
2. Convert every item in this plan into tracked implementation issues.
3. Assign dependencies, acceptance criteria and test requirements to each issue.
4. Implement shared contracts before page- or worker-specific code.
5. Implement the smallest end-to-end vertical slice and validate it before scaling horizontally.
6. Add structured logs, metrics, audit events and failure states while implementing—not after completion.
7. Add tests in the same pull request as the implementation.
8. Update architecture decisions and operational documentation whenever behavior changes.
9. Run the full stage verification suite in a clean environment.
10. Hold a stage-gate review and record pass, conditional pass or fail.

## 6. Testing and verification plan

- Validate that every requirement appears in the traceability matrix and has a target stage.
- Run monorepo lint, type-check and empty-build commands successfully.
- Validate that forbidden imports between applications fail a dependency-boundary test.
- Validate environment schemas against example files for development, test, staging and production.
- Perform an architecture review using representative flows: signup, payment, generation, media processing, refund and cleanup.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Architecture decision record set
- Requirement traceability matrix
- Monorepo skeleton
- Coding and security standards
- Environment matrix
- Root and application AGENTS.md files
- Stage gate checklist

## 8. Acceptance criteria

- Every todo in `todos1.md` is checked or explicitly deferred with an approved issue.
- All stage tests pass from a clean checkout and clean infrastructure state.
- No open Critical or High severity defect remains.
- Medium defects have owners, deadlines and accepted risk.
- Documentation accurately matches the implemented commands and architecture.
- Audit, logging and error-handling requirements are implemented for every sensitive flow.
- The stage owner and reviewer sign off the stage gate.

## 9. Rollback and recovery requirements

- Identify all database, infrastructure, configuration and API-contract changes introduced by this stage.
- Document how to revert each change without losing authoritative data.
- Test rollback for every destructive or high-risk change.
- Preserve compatibility during rolling deployment where possible.
- Store recovery evidence with the stage review.

## 10. Risks and mitigations

- **Scope growth before foundations stabilize** — record a concrete mitigation, owner and trigger during stage planning.
- **Mixing long-running work into HTTP requests** — record a concrete mitigation, owner and trigger during stage planning.
- **Inconsistent package versions** — record a concrete mitigation, owner and trigger during stage planning.
- **Unclear ownership of credits and payments** — record a concrete mitigation, owner and trigger during stage planning.
- **ARM64/AMD64 native dependency drift** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
