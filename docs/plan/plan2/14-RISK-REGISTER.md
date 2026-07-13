# Risk Register

| ID | Risk | Severity | Evidence/trigger | Mitigation | Release effect |
|---|---|---:|---|---|---|
| R-001 | Double charging/incorrect credits | Critical | reserve then second debit in current generation worker | account/reservation state machine, DB serialization, concurrency tests | blocks all paid jobs |
| R-002 | Generated result disappears | Critical | provider URL stored without durable ingestion | stream/validate/store/create asset before success | blocks generation/removal |
| R-003 | Metadata-only uploads | Critical | Asset row can exist without object | upload session/init/complete/worker promotion/reconciliation | blocks assets/tools |
| R-004 | Customer mutates provider | Critical | normal settings route updates global provider | remove customer route, admin capability, SSRF controls | blocks launch |
| R-005 | Public provider topology | High | unauthenticated provider endpoint | safe model catalog and admin-only inventory | blocks launch |
| R-006 | Concurrent ledger corruption | Critical | latest ledger row without serialization | row/advisory lock and account version | blocks billing |
| R-007 | Media output deleted | Critical | temp-dir output returned after cleanup | upload before cleanup, asset output | blocks local tools |
| R-008 | FFmpeg unavailable/incompatible | High | media image lacks installation | pinned FFmpeg image and codec smoke | blocks video tools |
| R-009 | IDOR/workspace leakage | Critical | inconsistent active workspace/project access | centralized authorization and E2E security tests | blocks multi-user launch |
| R-010 | Placeholder scope presented as complete | High | hundreds planned vs few implemented routes | manifest/flags/dead-control test | blocks truthful release |
| R-011 | Mock API bypasses platform controls | Critical | uploaded plan suggests frontend direct call | browser only calls job API | blocks mock integration |
| R-012 | Watermark removal abuse | High | powerful removal flow | attestation, limits, audit, policy, reporting | blocks removal release |
| R-013 | Provider SSRF/secret compromise | Critical | configurable base URL/credential | admin-only, allowlist/DNS protections, secret rotation | blocks provider admin |
| R-014 | Duplicate queue delivery | High | asynchronous transport | idempotent job/attempt/output/reservation | blocks reliability gate |
| R-015 | OpenCut upstream instability | High | rewrite underway; classic archived | adapter/microfrontend/pinned commit/feature flag | editor stays later release |
| R-016 | Editor directly accesses core data | Critical | tempting monorepo integration | one-time sessions and core APIs only | blocks editor |
| R-017 | Backup exists but restore fails | Critical | untested backups | scheduled restore drills and evidence | blocks production |
| R-018 | Migration or deploy cannot roll back | High | schema breadth | migration review, backup, forward-fix/rollback drill | blocks release |
| R-019 | Corrupt/oversized provider output | High | untrusted remote bytes | streaming limits, MIME sniff, checksum, quarantine | blocks output ingestion |
| R-020 | Unrevoked/banned sessions remain active | Critical | account status not consistently enforced | session invalidation and every-layer enforcement tests | blocks security gate |
| R-021 | Invoices/payments target wrong account | High | personal/workspace ambiguity | immutable billing account and membership validation | blocks billing |
| R-022 | System worker acknowledges no-op tasks | High | scaffold handlers | side-effect completion or retryable failure only | blocks notifications/invoices/cleanup |
| R-023 | Marketing copy misrepresents product | Medium | Lunexa subscription copy | replace product config and CTA checks | blocks public launch |
| R-024 | Static audit misses compile/runtime defects | High | no reproducible baseline proof | first milestone frozen install/build/test/container report | blocks implementation sign-off |
