# Plan 1 — Execution Checklist

## Foundation
- [ ] Approve product scope, supported countries, and legal positioning.
- [ ] Initialize pnpm/Turborepo monorepo and strict TypeScript configuration.
- [ ] Start and validate PostgreSQL, Redis, MinIO, and Mailpit.
- [ ] Establish migrations, seed data, shared schemas, and environment validation.
- [ ] Add CI checks for lint, types, tests, migrations, and secret scanning.

## Web
- [ ] Public SEO site and free-tool landing pages.
- [ ] Authentication, sessions, account security, and role authorization.
- [ ] User dashboard, projects, assets, jobs, plans, credits, and invoices.
- [ ] Admin dashboard for providers, models, pricing, margins, users, and jobs.
- [ ] Payments, idempotent webhooks, credit purchases, and subscriptions.

## Generation
- [ ] Provider/model admin configuration with encrypted credentials.
- [ ] Normalized provider adapter contract and OpenAI-compatible adapter.
- [ ] Async submit/poll/webhook lifecycle with retries and dead-letter handling.
- [ ] Credit reservation, settlement, refund, and immutable ledger.
- [ ] Moderation, spending caps, provider health, fallback, and audit logs.

## Media
- [ ] Secure upload validation and signed MinIO flows.
- [ ] Image and video watermark-removal workflows.
- [ ] Join, trim, resize, compress, convert, subtitle, overlay, and export.
- [ ] Output verification, cancellation, progress, cleanup, and resource limits.

## System
- [ ] Email templates and delivery tracking.
- [ ] Plain PDF invoices and immutable numbering.
- [ ] Retention, cleanup, recovery, scheduled jobs, and operational alerts.
- [ ] Database/media backup and tested restore procedures.

## Quality and launch
- [ ] Unit, integration, contract, end-to-end, failure, and load tests.
- [ ] Accessibility, SEO, browser, mobile, and performance verification.
- [ ] Security review, threat model, abuse controls, and privacy review.
- [ ] Staging deployment, runbooks, dashboards, alerting, and rollback drill.
- [ ] Production launch gates signed off with no critical open issues.
