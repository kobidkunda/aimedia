# Financial model

Credit cost must exceed provider variable cost plus storage/queue margin.

Formula:
- `credit_value_minor = plan_price_minor / included_credits`
- `gross_margin = credit_value_minor * charged_credits - provider_cost_minor - infra_cost_minor`
- disable model when projected gross margin <= 0 unless admin override exists

Ledger is append-only. Balance is latest `balanceAfter`.
