# Admin Billing Operations

## Credits

Use `/admin/credits` for manual credit grants, corrections, refunds, and expiry adjustments. Every change creates an immutable `CreditLedger` entry and an `AuditLog` event. The operator must supply a non-empty audit note. Credit-balance writes take a per-user PostgreSQL advisory lock so concurrent operator changes cannot overwrite each other.

## Subscriptions

Use `/admin/subscriptions` to change a subscription's plan, status, or end-of-period cancellation setting. Changes retain the existing gateway identifiers and billing-period dates. A plan change applies the selected plan's price and credits for the subscription's existing interval. Every change records before/after values and the operator's reason in `AuditLog`.

## Plans

`/admin/plans` displays the configured subscription plans, active state, monthly price and credits, and number of linked subscriptions. Plan definitions remain managed through the existing billing configuration and seed/migration workflow.
