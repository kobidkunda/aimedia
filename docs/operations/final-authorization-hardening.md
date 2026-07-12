# Final authorization hardening operations

## Secrets

Set `AUTHORIZATION_CONTEXT_SECRET` to an independently generated value of at
least 32 bytes. Set `STRIPE_WEBHOOK_SECRET` and/or `RAZORPAY_WEBHOOK_SECRET`
from the gateway control plane. Store them in the deployment secret manager,
never `.env` files committed to Git. Rotation uses an overlap deployment: stop
new submissions, drain queues whose contexts use the old secret, deploy the
new secret, then resume. Never print these values, webhook signatures, or raw
authorization contexts.

## Durable enqueue recovery

Job creation and `QueueOutbox` insertion commit together. Queue publication
updates the outbox only after BullMQ acknowledges it. Run the system `recovery`
task at least once per minute; it rechecks current database authorization,
creates a fresh signed context, and republishes pending rows idempotently.
`PaymentWebhookEvent` is likewise durable before settlement publication.
Alert on pending age over five minutes or repeated `attempts` growth.

## Financial ownership remediation

New workspace-authorized Payment, CreditLedger, and Invoice rows must carry
`workspaceId`; personal policy writes explicit `NULL`. Migration leaves legacy
NULL rows unclassified because ownership cannot be inferred safely. Before
treating a legacy row as personal, reconcile it against gateway and invoice
records and update it through an audited operator procedure.

## Role mapping rollback

The rollback restores only the immediately prior explicit capability mapping;
it never reintroduces numeric/rank authorization. Take a database backup and
identify a current ADMIN actor, then run:

```sh
psql "$DATABASE_URL" -v actor_id='<admin-user-id>' -f packages/db/prisma/rollback/20260712_restore_prior_workspace_role_mappings.sql
```

The transaction preserves roles and permission rows, replaces only their join
mappings, increments every affected authorization version, and inserts an
audit row per role. Versioned cache keys make old entries unreachable and the
30-second maximum TTL expires them. Forward recovery is `prisma migrate deploy`
followed by the normal idempotent seed. Rollback cannot reconstruct custom
mapping edits made after the expanded defaults; restore those from audit or
backup instead.
