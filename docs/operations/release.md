# Build and release

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

Production additions needed outside development compose:
- TLS reverse proxy
- managed backups/offsite retention
- object lifecycle policy
- metrics scraper and alerting
- secret manager or encrypted env injection

## Local application compose overlay

```sh
docker compose -f compose.yaml -f compose.app.yaml up --build
```
