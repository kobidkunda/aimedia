# Plan 1 implemented scope

Implemented non-UI/UX foundations for ISS platform.

## Product scope

Launch tools:
- visible watermark removal workflow gate only; no DRM/copyright bypass claim
- background removal
- upscale
- transcode
- smart join
- image/video generation through provider adapters

Paid features:
- higher generation limits through credit ledger
- project storage
- exports
- invoices

## Architecture

- TypeScript monorepo with pnpm workspaces
- Next.js app in `applications/web`
- Node/BullMQ workers in `applications/worker-*`
- PostgreSQL via Prisma in `packages/db`
- Redis queues in `packages/queue`
- MinIO/S3 private object helpers in `packages/storage`
- provider adapter contract in `packages/providers`
- credit/invoice core in `packages/billing`
- FFmpeg/Sharp helpers in `packages/media`
- logging/metrics helpers in `packages/observability`
- secret encryption/policy helpers in `packages/security`

UI/UX screens intentionally skipped per instruction.
