# ISS Platform Scaffold

Infrastructure-only Docker Compose plus application boundaries and a complete implementation plan for an AI media generation and finishing platform.

## Repository layout

```text
iss-platform-scaffold/
├── AGENTS.md
├── applications/
│   ├── AGENTS.md
│   ├── web/
│   ├── worker-generation/
│   ├── worker-media/
│   └── worker-system/
├── compose.yaml
├── turbo.json
├── .env.example
├── infrastructure/
│   ├── compose.yaml
│   ├── config/
│   ├── backups/
│   └── scripts/
└── docs/
    └── plan/
        └── plan1/
```

## What Compose starts

- PostgreSQL
- Redis
- MinIO
- MinIO bucket initializer
- Mailpit
- Adminer under the optional `tools` profile

It intentionally does **not** start Next.js or any application worker.

## Quick start

```bash
corepack enable
corepack pnpm install
./infrastructure/scripts/bootstrap.sh
./infrastructure/scripts/start.sh
./infrastructure/scripts/status.sh
./infrastructure/scripts/health.sh
./infrastructure/scripts/generate-app-env.sh
```

Optional database UI:

```bash
./infrastructure/scripts/start.sh --tools
```

Default development endpoints are printed by the start script.

## Validation

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

Architecture boundaries are enforced by `corepack pnpm boundaries`.
