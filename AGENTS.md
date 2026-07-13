# AGENTS.md

## Scope
This repository contains application boundaries, infrastructure, and implementation plans for ISS.

## Start here

1. Use Node.js 20.11+ and pnpm 9.15 through Corepack.
2. Run `./infrastructure/scripts/bootstrap.sh` once.
3. Start infrastructure with `./infrastructure/scripts/start.sh`.
4. Develop applications under `applications/`; infrastructure Compose does not run application code.
5. Validate changes with `corepack pnpm lint`, `corepack pnpm typecheck`, `corepack pnpm test`, and `corepack pnpm build`.
6. applications frontend ui ux must be accordingly to DESIGN.md and and frontend ui ux here docs/webui* here always reference these for making any froenend changes 

## Rules
- Keep permanent data in PostgreSQL/MinIO, never Redis.
- Use Redis only for queues, cache, locks, rate limits, and ephemeral state.
- Never commit `.env`, API keys, generated media, or customer data.
- Each application must follow its local `AGENTS.md`.
- Any change must include validation, tests, logs, failure handling, and documentation.

## Boundaries
- `applications/web` owns Next.js pages and lightweight APIs only.
- Long-running generation, media, cleanup, invoices, webhooks, and recovery work must be queued through BullMQ workers.
- Shared domain behavior belongs in `packages/*`; applications must not import from another application.
- Sensitive packages are owned in `CODEOWNERS` and require focused review.
