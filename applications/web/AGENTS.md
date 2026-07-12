# Web Application

- Build with Next.js App Router and strict TypeScript.
- Own public pages, SEO, auth, dashboards, admin, billing, project APIs, and job submission.
- Never perform long-running AI or media work in request handlers; enqueue it in Redis/BullMQ.
- Validate every boundary, authorize every resource, and use idempotency for payments and job creation.
- Read/write permanent state through PostgreSQL; access media through signed MinIO URLs.
- Include accessibility, responsive UI, structured logs, tests, and safe error messages.
