# ADR-002 — Credit reservation state machine

**Decision:** use a serialized billing account and reservation state `PENDING -> SETTLED|RELEASED|EXPIRED`. Settlement never performs a second available-balance debit.

**Reason:** current reserve-then-spend logic can double-charge and fail after provider success.
