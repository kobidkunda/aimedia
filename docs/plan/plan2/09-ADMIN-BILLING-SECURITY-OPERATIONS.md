# Admin, Billing, Security, and Operations

## Administration

### Users and workspaces

- Invite/provision instead of inserting unusable user rows.
- Detail, roles, status, sessions, revoke, suspend/ban/unban.
- Workspace membership, invitations, ownership transfer, seat and billing support.
- Account deletion/anonymization workflow with legal retention exceptions.

### Providers and models

- Admin capability only.
- Encrypted credentials, rotation, no read-back.
- Safe base URL and SSRF controls.
- Health test, circuit state, concurrency, priority, daily/monthly spend limits.
- Model capability/config/pricing validation and display catalog.
- Audit every change.

### Jobs

- Detail, immutable scope, attempts, events, input/output assets, provider request IDs.
- Explicit cancel/retry actions through state machine.
- Dead-letter and reconciliation tools.
- No arbitrary status editing.

### Billing

- Plans, entitlements, top-ups, subscription lifecycle.
- Credit adjustments require reason, actor, target validation, and audit; high-value changes may require approval.
- Payments, invoices, refunds, credit notes.
- Usage and anomaly reports.

### Safety/support

- Moderation and abuse cases.
- Watermark-removal rights attestation/mask evidence.
- Support ticket queue, assignment, priority, SLA, reply, close/reopen.

### System health

- Web/DB/Redis/queues/workers/provider/storage health.
- queue depth/age/failure rate;
- storage usage/orphans;
- reservation anomalies;
- backup status and last restore drill.

## Billing implementation

### Billing owner

Choose one model and apply everywhere:

- personal billing account for personal projects; workspace billing account for workspace projects; or
- workspace-only billing for all project jobs.

Record immutable `billingAccountId` on every job/invoice/payment.

### Mock checkout

- Create a real Payment/Order state.
- Simulate verified settlement through the same internal settlement service as a future gateway webhook.
- Grant credits/subscription idempotently.
- Generate invoice and notification.
- Never directly mutate balance from browser success page.

### Invoice

- Serialized invoice number.
- Billing identity and tax fields required by configured jurisdiction.
- Immutable line/tax/total snapshot.
- PDF generated in system worker, stored in MinIO, signed download.
- Refund/credit-note relation.

## Security requirements

- Exact trusted origins and secure HttpOnly cookies.
- CSRF review for state-changing requests.
- CSP/HSTS/nosniff/frame/referrer/permissions policies.
- Production startup fails on missing/default secrets.
- Provider outbound SSRF/DNS-rebinding defense.
- Zod validation and bounded payloads.
- Streaming upload/download limits and MIME sniffing.
- Signed URL TTL and object-key safety.
- Rate limits by IP/user/workspace/operation.
- Session revocation and banned-user enforcement everywhere.
- Secret/PII/prompt/log redaction policy.
- Data export/delete, retention, backup encryption, and access logging.
- Rights attestation and abuse monitoring for watermark removal.

## Observability

- Correlation ID across HTTP, outbox, queue, job, attempt, provider, storage, and notification.
- Structured logs with safe error codes.
- Metrics: HTTP latency/errors, queue depth/age, job outcomes/latency, provider latency/status, credits/reservations, storage failures, reconciliation counts.
- Alerts: failure spikes, queue delay, provider outage, storage errors, stuck reservations/jobs, backup failure, negative/inconsistent balances.
- Runbooks and owner/escalation for every alert.

## Backups and recovery

- Automated PostgreSQL and MinIO backups.
- Redis persistence appropriate for BullMQ, while PostgreSQL remains authoritative.
- Regular restore drill with evidence.
- Deployment rollback and migration forward-fix strategy.
- Reconciliation can rebuild queue transport from outbox and repair incomplete storage/job sagas.
