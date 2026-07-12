# worker-system

System worker for email, invoices, cleanup, scheduled tasks, stuck-job recovery and operational notifications.

Run from the repository root:

```sh
corepack pnpm --filter @iss/worker-system start
corepack pnpm --filter @iss/worker-system typecheck
```

Application source will be initialized here during implementation. Read the local `AGENTS.md` before making changes.
