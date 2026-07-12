# Stage 5: AI Provider Gateway, Model Registry, Routing and Generation Worker

## 1. Stage objective

Create a secure, admin-configurable, provider-agnostic generation platform supporting OpenAI-compatible and custom asynchronous APIs.

## 2. Entry criteria

- Provider contracts and commercial terms
- Credits and pricing domain model
- Redis/BullMQ
- MinIO storage
- Generation UI contracts

## 3. Scope and execution rules

- This stage must be executed in the stated order unless a dependency review explicitly approves parallel work.
- Every implementation item requires an owner, issue ID, pull request, test evidence and documentation update.
- No item is considered complete because the UI exists; backend enforcement, failure handling, security, observability and tests are mandatory.
- Any deferred item must be moved into a dated backlog issue with risk and impact recorded.
- Production secrets and real customer data must never be used in local or automated tests.
- All commands, migration steps and operational procedures must be reproducible from a clean checkout.

## 4. Detailed implementation plan

### 4.1 Provider registry

1. Implement provider records with encrypted credentials, base URL, auth type, custom headers, timeouts, retries, regions, concurrency and spend limits.
2. Implement connection testing, credential rotation and masked request logging.
3. Implement provider enable/disable and maintenance modes.
4. Implement provider-level health metrics and alert thresholds.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.2 Model registry

1. Implement model records for text, image, video, audio and multimodal capabilities.
2. Store input types, reference limits, resolutions, durations, aspect ratios, output formats, commercial-use flags and regional restrictions.
3. Implement versioned request templates and response mappings.
4. Implement admin test generation with an explicit cost warning.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.3 Adapter architecture

1. Create OpenAI-compatible text and image adapters.
2. Create generic synchronous REST, asynchronous polling and webhook adapters.
3. Create provider-specific adapters only when generic configuration cannot express the contract.
4. Normalize provider statuses, errors, progress and outputs into internal contracts.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.4 Generation worker

1. Implement submit, poll, webhook, timeout, cancel, retry, download and finalize job steps.
2. Use idempotency keys and webhook deduplication.
3. Reserve credits before submission and settle only after the provider outcome is known.
4. Download provider output into controlled storage before external URLs expire.

**Completion evidence**

- Implementation pull request(s).
- Automated test output.
- Updated documentation and operational notes.
- Reviewer approval.

### 4.5 Routing and resilience

1. Implement manual model selection and task-based recommended routing.
2. Implement approved provider failover without silently downgrading quality.
3. Implement circuit breakers, concurrency controls, rate-limit handling and backoff.
4. Implement daily and monthly spend protection and margin protection.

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

- Contract-test every adapter using recorded fixtures with secrets removed.
- Test synchronous, polling and webhook completion flows.
- Test duplicate webhook, delayed webhook, provider timeout, cancellation and failover behavior.
- Test credit reservation, settlement and refund under every provider outcome.
- Test malicious or invalid admin request templates and response mappings.
- Load-test queue throughput and provider concurrency limits.

### Mandatory test evidence

- Command output or CI links for lint, type-check, unit, integration and end-to-end tests.
- Screenshots or recordings for user-visible and admin-visible acceptance flows.
- Database migration and rollback evidence where applicable.
- Performance, security or recovery evidence where applicable.
- A completed requirement-to-test mapping for this stage.

## 7. Deliverables

- Provider admin module
- Model registry
- Adapter SDK
- Generation worker
- Routing engine
- Health and spend controls
- Provider contract test suite

## 8. Acceptance criteria

- Every todo in `todos5.md` is checked or explicitly deferred with an approved issue.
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

- **Directly exposing provider keys** — record a concrete mitigation, owner and trigger during stage planning.
- **Charging users for failed jobs** — record a concrete mitigation, owner and trigger during stage planning.
- **Silent provider substitution** — record a concrete mitigation, owner and trigger during stage planning.
- **Expired external result URLs** — record a concrete mitigation, owner and trigger during stage planning.
- **Schema mappings that leak secrets** — record a concrete mitigation, owner and trigger during stage planning.

## 11. Exit gate

The stage may advance only when implementation, tests, documentation, security review, operational review and rollback evidence are complete. The next stage owner must confirm that all declared dependencies are usable and stable.
