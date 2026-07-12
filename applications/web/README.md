# web

Next.js frontend for ISS operator workflows.

## Features

- Responsive landing dashboard for desktop and mobile.
- Generation job composer with prompt presets, media type, model, and user fields.
- Provider health, credit balance, job result, and pipeline status panels.
- Safe API error messages with structured server logs.
- Mock-safe API routes for local frontend validation without generated media or customer data.

## Commands

Run from repository root:

```sh
corepack pnpm --filter @iss/web dev
corepack pnpm --filter @iss/web typecheck
corepack pnpm --filter @iss/web build
corepack pnpm test -- tests/unit/web-routes.test.ts
```
