# Testing, CI/CD, and Release Gates

## 1. CI stages

```mermaid
flowchart LR
  A[Checkout pinned commit] --> B[pnpm install --frozen-lockfile]
  B --> C[Prisma generate + schema validate]
  C --> D[Lint + dependency boundaries]
  D --> E[Typecheck]
  E --> F[Unit tests]
  F --> G[Postgres/Redis/MinIO integration tests]
  G --> H[Provider contract + worker tests]
  H --> I[Next.js + container builds]
  I --> J[Playwright E2E + accessibility]
  J --> K[Security + image scan + SBOM]
  K --> L[Staging migrate/deploy/smoke]
  L --> M[Manual go/no-go evidence]
```

## 2. Test layers

| Layer | Required proof |
|---|---|
| Unit | validators, authorization, state machines, entitlements, credit invariants, storage keys, URL/SSRF checks |
| DB integration | concurrent reservation, idempotency, outbox, workspace authorization, lifecycle deletion |
| Contract | every mock capability and every failure mode |
| Worker | attempt/retry/cancel, output ingestion, media upload, duplicate delivery, temp cleanup |
| API | success/validation/auth/permission/IDOR/rate/idempotency for every route |
| Browser E2E | signup through generation/removal/download/billing/support and key admin journeys |
| Accessibility | WCAG 2.2 AA-oriented automated and manual keyboard/screen-reader checks |
| Security | IDOR, privilege escalation, CSRF, SSRF, malicious upload, session revocation, abuse limits |
| Performance | upload, dashboard, asset pagination, concurrent jobs, queue throughput, editor later |
| Resilience | Redis/provider/MinIO outage, worker restart, duplicate message, DB retry, rollback/restore |

## 3. Mandatory browser journeys

1. Register, verify, onboard, log out/in, reset password.
2. Create/switch workspace and create project.
3. Upload image and verify preview/download.
4. Generate image; verify durable asset and exactly one charge.
5. Background remove; verify transparent derivative and lineage.
6. Watermark remove; verify attestation, comparison, derivative, audit.
7. Fail provider and verify terminal failure/refund/no asset.
8. Cancel queued/running operation and verify release/cleanup.
9. Run one image and one video local tool.
10. Mock checkout and invoice PDF.
11. Notification read state and support thread.
12. Admin user/provider/model/job/credit/support operation with audit.
13. Cross-user/workspace unauthorized access attempts.

## 4. Release gates

### Feature truthfulness

- no dead control or placeholder claim;
- unreleased routes hidden;
- navigation/CTA crawler test passes.

### Financial

- reserve once, settle once, release once;
- mutually exclusive terminal reservation states;
- concurrency cannot overspend or corrupt balance;
- retries cannot duplicate jobs/charges.

### Storage

- every active asset has an object;
- every successful generation has assets;
- signed links expire;
- permanent deletion and reconciliation proven;
- worker local paths never appear in output.

### Authorization

- IDOR suite passes;
- revoked member/banned user loses access promptly;
- normal user cannot access provider/admin/adjustment APIs;
- worker envelopes cannot be replayed.

### Operations

- readiness covers dependencies;
- backup/restore and deploy rollback proven;
- queue/dead-letter recovery proven;
- alerting tested.

### UX/accessibility

- desktop and mobile journeys pass;
- keyboard and screen-reader critical flows pass;
- loading/error/empty/cancel/retry states are usable.

## 5. Baseline limitation

The prior audit was static; it did not prove dependency installation, compilation, tests, migrations, or containers. The first implementation task is to run the committed lockfile in CI and publish an explicit baseline report. No prior “build verified” document overrides current reproducible CI evidence.
