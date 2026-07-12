# Applications

- `web`: Next.js public site, dashboard, admin, auth, billing, and lightweight APIs.
- `worker-generation`: provider adapters, routing, AI job lifecycle, credits, and result ingestion.
- `worker-media`: FFmpeg/Sharp processing, watermark tools, joining, exports, and validation.
- `worker-system`: email, invoices, cleanup, scheduled tasks, and recovery.

Applications are developed and run separately from `compose.yaml`. Share contracts through typed packages when the monorepo is initialized; never couple workers through direct process calls.
