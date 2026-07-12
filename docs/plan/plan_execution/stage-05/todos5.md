# Stage 5 Todos: AI Provider Gateway, Model Registry, Routing and Generation Worker

## How to use this checklist

- Check an item only after implementation, review and required tests are complete.
- Add the issue or pull-request reference beside each completed item.
- Use `[!]` in working notes for blocked items, but do not mark them complete.
- A stage cannot close with unchecked Critical or High-risk items.

## A. Entry and planning

- [ ] Confirm stage owner, reviewers and target completion date.
- [ ] Verify every dependency listed in `plan5.md`.
- [ ] Create implementation issues for every workstream and test item.
- [ ] Add acceptance criteria and rollback notes to each issue.
- [ ] Update the requirement traceability matrix.
- [ ] Confirm no production secrets or customer data are used.

## B.1 Provider registry

- [ ] Implement provider records with encrypted credentials, base URL, auth type, custom headers, timeouts, retries, regions, concurrency and spend limits.
- [ ] Implement connection testing, credential rotation and masked request logging.
- [ ] Implement provider enable/disable and maintenance modes.
- [ ] Implement provider-level health metrics and alert thresholds.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.2 Model registry

- [ ] Implement model records for text, image, video, audio and multimodal capabilities.
- [ ] Store input types, reference limits, resolutions, durations, aspect ratios, output formats, commercial-use flags and regional restrictions.
- [ ] Implement versioned request templates and response mappings.
- [ ] Implement admin test generation with an explicit cost warning.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.3 Adapter architecture

- [ ] Create OpenAI-compatible text and image adapters.
- [ ] Create generic synchronous REST, asynchronous polling and webhook adapters.
- [ ] Create provider-specific adapters only when generic configuration cannot express the contract.
- [ ] Normalize provider statuses, errors, progress and outputs into internal contracts.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.4 Generation worker

- [ ] Implement submit, poll, webhook, timeout, cancel, retry, download and finalize job steps.
- [ ] Use idempotency keys and webhook deduplication.
- [ ] Reserve credits before submission and settle only after the provider outcome is known.
- [ ] Download provider output into controlled storage before external URLs expire.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.

## B.5 Routing and resilience

- [ ] Implement manual model selection and task-based recommended routing.
- [ ] Implement approved provider failover without silently downgrading quality.
- [ ] Implement circuit breakers, concurrency controls, rate-limit handling and backoff.
- [ ] Implement daily and monthly spend protection and margin protection.
- [ ] Add unit and integration tests for this workstream.
- [ ] Add failure-state, permission and recovery tests for this workstream.
- [ ] Update documentation and runbooks for this workstream.
- [ ] Complete code review and resolve all findings.


## C. Security, reliability and operations

- [ ] Validate authorization for every new route, action, worker and data query.
- [ ] Validate inputs with shared schemas at every trust boundary.
- [ ] Ensure secrets, tokens, personal data and payment details are masked in logs.
- [ ] Add structured logs with correlation IDs for all new background and HTTP flows.
- [ ] Add metrics for success, failure, duration, retries and resource usage.
- [ ] Add idempotency to payment, credit, webhook and retry-sensitive operations.
- [ ] Add timeout, cancellation and retry behavior for external and long-running work.
- [ ] Confirm permanent state is stored in PostgreSQL, not Redis.
- [ ] Confirm temporary objects and files have cleanup paths.
- [ ] Document operational alerts and recovery actions.

## D. Required tests

- [ ] Contract-test every adapter using recorded fixtures with secrets removed.
- [ ] Test synchronous, polling and webhook completion flows.
- [ ] Test duplicate webhook, delayed webhook, provider timeout, cancellation and failover behavior.
- [ ] Test credit reservation, settlement and refund under every provider outcome.
- [ ] Test malicious or invalid admin request templates and response mappings.
- [ ] Load-test queue throughput and provider concurrency limits.

## E. Documentation and handoff

- [ ] Update root and application AGENTS.md files if start commands or boundaries changed.
- [ ] Update environment examples and configuration documentation.
- [ ] Update API contracts and generated documentation.
- [ ] Update architecture decision records for significant decisions.
- [ ] Update support and operations runbooks.
- [ ] Record known limitations and deferred work.
- [ ] Attach screenshots, logs and test evidence to the stage review.

## F. Stage completion checklist

- [ ] Lint passes.
- [ ] Type-check passes.
- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] Contract tests pass where applicable.
- [ ] End-to-end tests pass where applicable.
- [ ] Accessibility and visual tests pass for user-facing changes.
- [ ] Security review is complete.
- [ ] Performance or load validation is complete where applicable.
- [ ] Backup, restore or rollback validation is complete where applicable.
- [ ] No unresolved Critical or High defects remain.
- [ ] Requirement traceability is complete.
- [ ] Stage owner signs off.
- [ ] Independent reviewer signs off.
- [ ] Next-stage owner accepts the handoff.
