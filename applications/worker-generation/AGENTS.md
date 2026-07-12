# Generation Worker

- Own AI provider submission, polling/webhooks, routing, cost calculation, credit reservation, settlement, refunds, and result ingestion.
- Provider integrations must implement a normalized adapter contract; never expose provider keys to clients.
- Every job must be idempotent, retry-safe, timeout-bounded, auditable, and recoverable after restart.
- Persist authoritative job and ledger state in PostgreSQL; Redis contains only queue/runtime state.
- Enforce spending limits, margin floors, moderation decisions, and exact provider/model snapshots.
