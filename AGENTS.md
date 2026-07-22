# AGENTS.md

## Scope
This repository contains application boundaries, infrastructure, and implementation plans for ISS.

## Start here

1. Use Node.js 20.11+ and pnpm 9.15 through Corepack.
2. Run `./infrastructure/scripts/bootstrap.sh` once.
3. Start infrastructure with `./infrastructure/scripts/start.sh`.
4. Develop applications under `applications/`; infrastructure Compose does not run application code.
5. Start the BullMQ workers with `corepack pnpm worker:all` (loads `.env.application.local` and runs the generation, media, and system workers). Without these processes the status page reports "no workers connected" for each queue.
6. Validate changes with `corepack pnpm lint`, `corepack pnpm typecheck`, `corepack pnpm test`, and `corepack pnpm build`.
7. applications frontend ui ux must be accordingly to DESIGN.md and and frontend ui ux here docs/webui* here always reference these for making any froenend changes 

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

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
