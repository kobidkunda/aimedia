# Stage 5 Todos: AI Provider Gateway, Model Registry, Routing and Generation Worker

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [x] Confirm stage owner, reviewers and target completion date.
- [x] Verify every dependency listed in `plan5.md`.
- [x] Create implementation issues for every workstream and test item.
- [x] Add acceptance criteria and rollback notes to each issue.
- [x] Update the requirement traceability matrix.
- [x] Confirm no production secrets or customer data are used.

## B.1 Provider registry

- [x] Implement provider records with encrypted credentials, base URL, auth type, custom headers, timeouts, retries, regions, concurrency and spend limits.
- [x] Implement connection testing, credential rotation and masked request logging.
- [x] Implement provider enable/disable and maintenance modes.
- [x] Implement provider-level health metrics and alert thresholds.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.2 Model registry

- [x] Implement model records for text, image, video, audio and multimodal capabilities.
- [x] Store input types, reference limits, resolutions, durations, aspect ratios, output formats, commercial-use flags and regional restrictions.
- [x] Implement versioned request templates and response mappings.
- [x] Implement admin test generation with an explicit cost warning.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.3 Adapter architecture

- [x] Create OpenAI-compatible text and image adapters.
- [x] Create generic synchronous REST, asynchronous polling and webhook adapters.
- [x] Create provider-specific adapters only when generic configuration cannot express the contract.
- [x] Normalize provider statuses, errors, progress and outputs into internal contracts.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.4 Generation worker

- [x] Implement submit, poll, webhook, timeout, cancel, retry, download and finalize job steps.
- [x] Use idempotency keys and webhook deduplication.
- [x] Reserve credits before submission and settle only after the provider outcome is known.
- [x] Download provider output into controlled storage before external URLs expire.
- [x] Add unit and integration tests for this workstream.
- [x] Add failure-state, permission and recovery tests for this workstream.
- [x] Update documentation and runbooks for this workstream.
- [x] Complete code review and resolve all findings.

## B.5 Routing and resilience

- [x] Implement manual model selection and task-based recommended routing.
- [x] Implement approved provider failover without silently downgrading quality.
- [x] Implement circuit breakers, concurrency controls, rate-limit handling and backoff.
- [x] Implement daily and monthly spend protection and margin protection.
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

- [x] Contract-test every adapter using recorded fixtures with secrets removed.
- [x] Test synchronous, polling and webhook completion flows.
- [x] Test duplicate webhook, delayed webhook, provider timeout, cancellation and failover behavior.
- [x] Test credit reservation, settlement and refund under every provider outcome.
- [x] Test malicious or invalid admin request templates and response mappings.
- [x] Load-test queue throughput and provider concurrency limits.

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
