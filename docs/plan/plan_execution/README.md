# ISS AI Media Platform — 10-Stage Execution Plan

This package contains ten execution stages. Every stage has:

- `planN.md` — the detailed implementation, testing, rollback and acceptance plan.
- `todosN.md` — the executable checklist used to track completion.

## Execution order

1. Foundation, scope, architecture and delivery governance
2. Infrastructure, Docker Compose and development environment
3. Database, domain model, authentication and authorization
4. Web application foundation, design system and core user experience
5. AI provider gateway, model registry, routing and generation worker
6. Credits, plans, payments, subscriptions and invoices
7. Media storage, uploads, processing, watermark tools and export pipeline
8. Complete user product workflows and creator experience
9. Admin platform, moderation, support, CMS and operational control
10. Quality, security, observability, deployment and production launch

## Mandatory rule

Do not begin the next stage until the current stage exit gate is passed, unless the architecture owner records an approved parallelization decision with risks and rollback boundaries.

## Coverage model

The package covers product scope, monorepo architecture, infrastructure, database, authentication, authorization, UI foundation, AI providers, queues, credits, billing, invoices, storage, uploads, media processing, watermark tools, user workflows, admin operations, moderation, support, CMS, SEO, testing, security, observability, deployment, recovery and launch.

“100% coverage” is treated operationally: every declared requirement must map to a stage, implementation issue, acceptance criterion and test. Any newly discovered requirement must be added to the traceability matrix before implementation.
