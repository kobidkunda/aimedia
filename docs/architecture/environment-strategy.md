# Environment Strategy

## Environments

| Environment | Purpose | Allowed Differences | Example File |
|---|---|---|---|
| local | Developer laptop or VM dependencies | Generated local secrets, localhost ports, lower concurrency | `.env.example` |
| test | Automated tests and disposable databases | Isolated DB/schema, Redis DB 1, fake provider/payment credentials | `.env.test.example` |
| staging | Production rehearsal | Production-like NODE_ENV, staging domains, test provider/payment keys | `.env.staging.example` |
| production | Customer traffic | Real credentials from secret manager, stricter concurrency and alerting | `.env.production.example` |

## Naming and Validation

- Environment variables use uppercase snake case.
- Application code loads configuration through `@iss/config`.
- Example files must validate with `EnvSchema` before a stage closes.
- Secrets are owned by the platform/security owner, rotated on personnel changes or suspected exposure, and never committed or logged.

## Host Architectures

- Development supports Linux ARM64 and AMD64 through Node.js 20.11+ and pinned container images.
- Production targets AMD64 OCI images unless an ARM64 deployment is explicitly tested.
- Native dependencies such as Sharp, Prisma engines and media tools must be verified on both the development host and production image architecture.
