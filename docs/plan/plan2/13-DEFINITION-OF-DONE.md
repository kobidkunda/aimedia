# Definition of Done

## Feature-level definition

A feature is done only when all applicable items are true:

### Product and UX

- released scope and acceptance criteria are documented;
- no dead controls or placeholder/fake data;
- desktop/mobile, loading, empty, validation, permission, failure, retry, cancel, and success states;
- accessible labels, focus, keyboard, announcements, contrast, and reduced motion;
- user-facing copy accurately reflects mock AI versus real platform behavior.

### Backend

- shared schema validation;
- authenticated identity and active workspace;
- capability and entitlement checks;
- idempotency and safe state transitions;
- persistent DB/storage side effects;
- audit/activity/notification behavior;
- safe error code and correlation ID.

### Jobs and credits

- one immutable actor/billing scope;
- attempt and events recorded;
- cancellation/retry supported where relevant;
- reservation settles/releases once;
- durable output exists before success;
- duplicate delivery is harmless.

### Storage

- object verified and MIME-sniffed;
- metadata and thumbnail/poster;
- authorized short-lived preview/download;
- lifecycle deletion and reconciliation;
- no local worker path in persistent/user state.

### Quality

- unit, integration, contract, API, and browser tests;
- accessibility and security coverage;
- logs/metrics/alerts where operationally important;
- docs, migration, runbook, rollback/feature flag;
- green production-like staging evidence.

## Page-level definition

A page is done only when all visible controls invoke real released actions, all data is authorized and scoped, all states are handled, direct URL access is protected, and its browser acceptance test passes.

## Stage-level definition

A stage is done only when:

- every task is completed or explicitly moved with rationale;
- migrations are deployed and rollback/forward-fix understood;
- all stage tests pass;
- security/financial/storage invariants remain green;
- staging smoke evidence is attached;
- release manifest is updated.

## Production definition

Production-ready requires all Release 1 gates, a tested backup restore, tested deployment rollback, operational alerts/runbooks, no P0/P1 release blocker, and stakeholder go/no-go approval based on evidence—not document checkmarks.
