# Final Authorization Fix Report

## Commits and files

Commit `0355e36` (`Harden final authorization boundaries`) contains the fix
wave. It touches the payment/job API boundaries, generation/media/system workers,
`packages/auth`, queue/config contracts, Prisma schema/migration/rollback,
billing routes, environment examples, operations documentation, and focused
authorization tests. Pre-existing dirty UI/provider/package work was not
staged.

## RED/GREEN evidence

1. Verified payment ingestion: RED was the existing ordinary-role request
   minting a ledger row and the replacement signed-webhook test initially
   returning 401. GREEN: valid raw-body HMAC is durably accepted with 202,
   forged/missing signatures deny, replay returns 409, and settlement tests
   cover success, succeeded replay, and persisted failure.
2. Authoritative admin: RED stale ADMIN session returned 200 after a mocked DB
   demotion. GREEN it returns 403 and no permission mutation follows.
3. Signed queue context: RED module was absent. GREEN canonical HMAC tests cover
   success, forgery, job mismatch and expiry; workers verify before database or
   external effects.
4. Atomic denial: RED worker state/event writes were separate and event errors
   swallowed. GREEN transaction simulation proves QueueEvent failure rolls job
   state back to QUEUED.
5. CAS claim: RED worker used unconditional update. GREEN tests prove claim
   winner returns true, loser false, and duplicate worker delivery performs no
   provider/media/credit effects.
6. Durable recovery: RED job creation had no recovery record. GREEN outbox test
   proves revoked current permission prevents retry and an authorized retry
   receives a fresh signed context and stable BullMQ id.
7. Workspace finance: RED credit/invoice/payment predicates were user-global.
   GREEN settlement tests assert workspace-bound Payment and CreditLedger
   predicates/writes; routes bind credit/invoice reads and writes.
8. Mapping rollback: RED no rollback artifact existed. GREEN disposable drill
   restored 16 prior explicit mappings, bumped 6 versions, inserted 6 audits,
   then forward seed recovery succeeded.

Minor GREEN evidence: fractional TTL rejected; role version index uses Redis
Set mutation/deletion Lua; the Prisma failure spy restores in `finally`.

## Migration, rollback, and drill

`20260712230000_authorization_final_hardening` deployed successfully after all
12 migrations to `iss_test`. Disposable `iss_authz_drill_20260712` was created,
migrated, seeded, rolled back (audit=6, bumped versions=6, mappings=16), seeded
forward, and dropped. Legacy financial NULL ownership is intentionally not
guessed; remediation and limitations are documented.

## Exact gates

- Focused: 8 files passed, 94 tests passed.
- `corepack pnpm lint`: 20/20 tasks; dependency-cruiser 676 modules / 2,796
  dependencies, zero violations.
- `corepack pnpm typecheck`: 30/30 tasks.
- `corepack pnpm test`: 21 files passed, 144 tests passed.
- `corepack pnpm build`: 20-package Turbo build completed; Next.js compiled,
  typechecked, generated 42/42 static pages, and finalized traces. Better Auth
  emitted its existing missing-build-secret warnings without failing the build.

## Self-review and remaining concerns

Secrets/signatures/raw contexts are never logged. Denial and claims are
conditional; durable state is PostgreSQL and Redis is transport/cache only.
Webhook validation supports the intentionally narrow `payment.succeeded`
schema. Rotation requires draining old signed contexts as documented. Legacy
NULL financial rows remain unclassified until audited remediation. The shared
worktree contained pre-existing changes in `worker-system`, config, and test
setup; staging was audited to avoid absorbing unrelated work.
