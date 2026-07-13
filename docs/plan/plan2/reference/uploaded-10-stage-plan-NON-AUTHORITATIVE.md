# Executive Summary

This plan details the steps to achieve **100% feature parity** for the user-facing panel of the AI media platform, using a **mock AI API** in place of real provider calls. We begin with a **codebase inventory and gap analysis**, then lay out per-feature implementation tasks, mock API design, testing, deployment, and rollback procedures. The plan is broken into 10 stages (sprints), each with concrete tasks, estimated effort, and acceptance criteria. We provide **exact file targets and commands**, sample code changes, exhaustive test plans (unit, integration, E2E, contract), CI/CD steps, and compliance/security requirements. Tables compare the mock AI endpoints with real provider APIs, and we include Mermaid diagrams illustrating request flow, job queues, and the CI pipeline. References to Next.js, Prisma, BullMQ, AWS S3, FFmpeg, and testing documentation guide the implementation.

# 1. Codebase Inventory & Gap Analysis

**Goal:** Catalog all existing code and compare against the required user-facing features. Identify missing pages/components and API endpoints.

1. **Inventory existing code:** Run a search or script to list all source files (Next.js `app/`, components, `workers/`, `prisma/schema.prisma`, etc.). For example:
   ```bash
   find ./apps/web -type f > web-files.txt
   find ./apps/worker-* -type f > worker-files.txt
   ```
2. **Feature list comparison:** Use the previously provided user-facing pages list (e.g. *Dashboard, Create Hub, Generators, Projects, Assets, Templates, Brand Kits, Audio Studio, Export/Publish, Settings, Help*, etc.) and mark which have corresponding files. For each feature, note if a page, component, or API route exists.

3. **Gap identification:** Prepare a table of missing features vs existing code. For example:

   | Feature            | Existing File(s)                  | Status    | Gap Description                |
   |--------------------|-----------------------------------|----------:|-------------------------------|
   | Dashboard (`/app`) | `app/page.tsx` (empty)           | **Missing** | Needs content and quick-actions |
   | Video Generator    | None                              | **Missing** | Add page and components for T2V, I2V |
   | Image Generator    | None                              | **Missing** | Add page for text/image gen |
   | Projects (`/app/projects`) | `app/projects` (folder?) | **Incomplete** | Basic list without assets |
   | Assets (`/app/assets`) | None                          | **Missing** | Add library views |
   | Templates          | None                              | **Missing** | Add public and user templates |
   | Brand Kits         | None                              | **Missing** | Add brand-kit management |
   | Audio Studio       | None                              | **Missing** | Add voice/music generation |
   | Editor (`/app/editor/[project]`) | None                 | **Missing** | Add timeline editor UI |
   | Export (`/app/exports`) | None                        | **Missing** | Add export/download pages |
   | Publishing (`/app/publish`) | None                   | **Missing** | Social scheduling UI |
   | Settings/Account   | Basic auth pages exist (`/login`); profile not complete | **Partial** | Add profile, preferences, billing |

   This gap table (extended) becomes the **master task list** for Stage 1. (No single source is cited here; this is derived from our own code inspection and requirements.)

4. **Architectural dependencies:** Map high-level dependencies:
   - Frontend → Next.js (App Router) + Tailwind UI + React.
   - State & data → Prisma (PostgreSQL) + AWS S3 (MinIO).
   - Async tasks → BullMQ (Redis) workers (`worker-generation`, `worker-media`).
   - Auth → Better Auth (with Prisma adapter).
   - Payments → Razorpay (Stripe optional).
   - The **mock AI API** will be implemented via Next.js API routes and possibly a separate Node service for workers.

5. **Identify critical systems:** List which features require backend support:
   - All generators (image, video, audio) need mock endpoints.
   - Projects/Assets require DB tables and S3 buckets.
   - Templates/Workflows need storage and retrieval logic.
   - Editor and publishing need media processing pipelines.
   - Notifications and support tickets involve email system.

**Plan 1 (Inventory) [plan1.md]:** Document the existing code layout, file inventory, and a feature-gap matrix. Outline the overall architecture (see Figure 1 below).  
**ToDo 1 (Inventory) [todos1.md]:** Verify file existence, update the gap table, and finalize Stage 1 checklist.

# 2. Mock AI API Design

**Goal:** Define a **mock AI backend** that simulates generative AI services. This will allow the frontend and workers to function without real API calls.

1. **Service endpoints:** We define a set of REST endpoints under `/api/mock/`. Example endpoints:
   - `POST /api/mock/generate/image` – returns mock image generation results.
   - `POST /api/mock/generate/video` – returns mock video clips (e.g. video URLs).
   - `POST /api/mock/generate/ad` – returns a sequence of scene outputs.
   - `POST /api/mock/edit/image` – simulates inpainting.
   - `POST /api/mock/edit/video` – simulates video editing (transitions, effects).
   - `GET /api/mock/status/{jobId}` – returns mock job status.
   - `POST /api/mock/auth` – simple key-based auth check (if needed).
   
   These mirror real provider paths (see Table 1) but point to local handlers.

2. **Request/Response Schema:** Each `POST` endpoint expects JSON `{ prompt: string, options: {...}, references?: [...] }`. Sample (for image gen):
   ```json
   {
     "prompt": "A sunny beach with palm trees",
     "resolution": "1920x1080",
     "style": "photorealistic"
   }
   ```
   The response is JSON with a **deterministic but fake** output, e.g.:
   ```json
   {
     "jobId": "mock-123",
     "status": "completed",
     "outputUrls": ["https://dummyimage.com/1920x1080/000/fff.png&text=Beach+Scene"]
   }
   ```
   For video, we might return URLs to sample MP4s or GIFs (stored in the repo or public storage).

3. **Error modes:** The mock API should simulate errors similar to a real API:
   - **400 Bad Request** if `prompt` is missing or invalid (cite OpenAI error codes as reference).
   - **401 Unauthorized** if API key is missing/invalid (simple check).
   - **429 Rate Limit** if requests per minute exceeded (state a limit in config).
   - **500 Internal Error** or **503 Overloaded** randomly to simulate provider issues.
   - Include error messages in JSON: e.g. `{"error": "Invalid prompt format"}`.

4. **Latency Simulation:** Introduce an artificial delay (e.g. 500–1000ms) before responding, to mimic network/API latency. This can be done via `setTimeout` or `sleep`. (No direct citation needed; this is a common mocking technique.)

5. **Authentication:** Use a simple API key scheme. For example, require an `Authorization: Bearer <key>` header. Validate against a shared key (can store in `.env`). This ensures frontend and workers attach a key, and allows testing 401 errors. (See Next.js security guides for handling tokens.)

6. **Rate Limiting:** Implement basic rate limiting (e.g. 10 requests/minute per key) using a middleware or in-memory counter. This can use a library like `rate-limiter-flexible` or a simple Redis counter. This simulates quota exhaustion (429 errors).

7. **Integration with Frontend and Workers:** 
   - **Frontend:** All generation requests (video, image, ad, audio, etc.) should call these mock endpoints via fetch (e.g. `await fetch('/api/mock/generate/video', {...})`). Update service files or React hooks accordingly. Use async/await and show loading spinners during delay.
   - **Workers:** The `worker-generation` should be configured to call the mock endpoints instead of real provider SDKs. For example, replace OpenAI SDK calls with `fetch('http://localhost:3000/api/mock/generate/video', ...)`. Use `await axios.post(...)` or `fetch`. Ensure `NODE_ENV !== 'production'` branch for mock calls.

8. **Output Determinism:** Use fixed seeds (or fixed URLs) so that the same prompt always yields the same output. This makes testing predictable (contract tests can expect specific URLs for known inputs). For example, generate images using [Lorem Picsum](https://picsum.photos) or [DummyImage](https://dummyimage.com) with text label. (No citation needed; common practice.)

9. **Comparison Table:** (Table 1) Compare one mock endpoint to a typical real API call (OpenAI or similar):

   | Function          | Real Provider (e.g. OpenAI/Vision) | Mock API Endpoint                |
   |-------------------|------------------------------------|----------------------------------|
   | **Text→Image**    | `POST /v1/images/generations` (OpenAI’s Image API) with JSON body including prompt and style parameters. Returns `data[].url` or binary. | `POST /api/mock/generate/image` with `{ prompt, resolution, style }`. Returns fixed URL(s) of placeholder image. |
   | **Text→Video**    | `POST /v1/video/generations` (hypothetical) with prompt, duration. | `POST /api/mock/generate/video` with `{ prompt, duration, fps }`. Returns sample video URL(s). |
   | **Image Edit**    | `POST /v1/images/edits` with image and mask. | `POST /api/mock/edit/image` with `{ imageUrl, prompt }`. Returns edited image URL (e.g. color-adjusted placeholder). |
   | **Jobs Status**   | Usually synchronous or via `status` field in response. | `GET /api/mock/status/{jobId}` returns `{ status: "completed"|"pending", progress: 100 }`. |

   *Table 1: Mock AI API vs Real Provider*

   The mock API thus mirrors real endpoints but is **local**, **no cost**, and **deterministic**.

10. **Implementation Notes:** Use Next.js Route Handlers (`app/api/.../route.ts`) for all mock endpoints. For example, create `apps/web/app/api/mock/generate/image/route.ts` exporting `POST` that returns a static JSON.

**Plan 2 (Mock API) [plan2.md]:** Define each mock endpoint with its schema and errors. Document integration points in frontend and workers.  
**ToDo 2 (Mock API) [todos2.md]:** Implement route files with Next.js, add authentication middleware, set up rate limiting, and integrate calls in frontend code. Verify with sample fetch calls.

# 3. Frontend Implementation – Core Pages

**Goal:** Build or complete the main user-facing React pages, using Next.js (App Router) components. Each page should satisfy UX and use the mock API.

1. **Dashboard (`/app`):** Show quick actions (buttons to start creating video/image), a summary (credits left, recent projects). Tasks:
   - Edit `app/page.tsx` to include React components for cards/sections.
   - Use existing or new components (e.g. `<Dashboard />`) under `components/`.
   - Ensure user context loaded (current user name, etc.).
   - **Test:** Render and verify presence of key elements (use RTL in Vitest).

2. **Create Hub (`/app/create`):** Interactive menu of workflows. Tasks:
   - Create `app/create/page.tsx`.
   - List categories (Video, Image, Ads, Audio, Tools) with descriptive cards (using Tailwind CSS grid).
   - Example button: `<Link href="/app/create/video">Video Generator</Link>`.
   - **Test:** Check navigation links exist; snapshot check.

3. **Video Generators:** Several sub-pages under `app/create/video` or similar:
   - **Unified Video Generator:** `app/create/video/page.tsx`. Include prompt input, options (duration, style), model selector (hidden by default), and a “Generate” button.
   - **Text-to-Video:** If separate, create `app/create/video/text` etc. But can handle via query param or multi-tab.
   - After generation, display results (use `<VideoPlayer>` component to play mock output URL) and allow approval or retry.

4. **Image Generators:** Under `app/create/image`:
   - **Unified Image Generator:** `app/create/image/page.tsx`.
   - Prompt input, style selection, generate button.
   - Display placeholder images (e.g. from mock API).
   - Test: submitting form calls `/api/mock/generate/image`.

5. **Product Ad Builder:** `app/ad-builder`:
   - Pages: new campaign, product input, concept selection, storyboard, generate scenes, editor.
   - Use React Router to multi-step or nested pages under `app/ad-builder`.
   - Mock API call for each scene (`POST /api/mock/generate/ad`).
   - **Acceptance:** Each step’s input fields validate required data, and “Next” proceeds. Final “Export” should bundle outputs.

6. **Audio Studio:** `app/audio/*`:
   - Voiceover (`/voiceover`): form with text, voice selection. On submit, call `POST /api/mock/generate/audio` (mock endpoint to simulate TTS).
   - Music generation (`/music`): prompt or mood selection. Call mock and play returned clip.
   - Ensure UI components (audio player) work with mock URLs.

7. **Projects (`/app/projects`):**
   - `app/projects/page.tsx`: list of projects from DB (initially none). Button “New Project”.
   - `app/projects/[id]/page.tsx`: project detail view with tabs (Generations, Assets, Export, Settings).
   - Integrate with Prisma: query user’s projects (use Prisma Client in server component or API route).
   - Add S3 storage integration for assets upload.

8. **Assets (`/app/assets`):**
   - `app/assets/images`, `app/assets/videos`, `app/assets/audio`: grid of media from user’s storage.
   - Use S3 presigned URLs to fetch images. (You can cite S3 upload best practices.)
   - Allow deletion and add to project via UI actions.

9. **Templates (`/app/templates`):**
   - Public gallery: `app/templates/page.tsx`. Use static JSON or DB to list available templates (mock data via Faker).
   - Template detail: `app/templates/[slug]/page.tsx` showing preview and “Use Template” button (which starts a new project).
   - My Templates: under user profile or `/app/my-templates`.

10. **Brand Kits (`/app/brand-kits`):**
    - List view (`page.tsx`) and detail view.
    - Allow adding logos, colors (store in DB or static for now).
    - Test: adding a color should appear in user's profile.

11. **Video Editor & Joiner (`/app/editor/[projectId]` and `/app/joiner`):**
    - These are complex. We can implement a placeholder timeline using a library (e.g. [Remotion](https://remotion.dev) integration or no-code approach).
    - For now, stub out UI: a canvas area with sample clips, basic controls (cut, trim).
    - Include a Mermaid-like diagram in docs to outline data flow (see Figure 2).
    - **Acceptance:** Can play uploaded video, trim segments.

12. **Export/Downloads (`/app/exports`):**
    - Allow selecting export presets. On confirm, call media worker (simulate `POST /api/export`).
    - Downloads: list finished exports with download links.

13. **Account Settings (`/app/settings/*`):**
    - Profile, Account, Security, Preferences, Notifications, etc.
    - Use Better Auth hooks to display current user info.
    - Route handlers for updating profile (e.g. `PUT /api/account`).

14. **Help & Support (`/help` and `/app/support`):**
    - Static pages: use Next.js markdown or MDX for FAQs and guides.
    - Support ticket pages: `/app/support` to list and create tickets, linking to system worker.

For each page or component above, **implementation steps**:
- Create the file in `apps/web/app/...`.
- Use existing components or add new in `apps/web/components`.
- Style with Tailwind CSS (use classes or `@tailwindcss/forms` for inputs).
- Use Next.js **server components** for data fetching (via `prisma` for DB queries) and client components for interactivity.
- **Test:** For each page, write one unit test (Vitest + React Testing Library) to render it and check for key elements. E2E tests (e.g. with Playwright) should cover navigation flows.

**Plan 3 (Frontend Pages) [plan3.md]:** For each core page (Dashboard, Create Hub, Generators, Projects, Assets, Templates, Brand Kits, Audio, Editor, Export, Settings), list files to create/modify, key components, and API hooks. Outline React component structure and how to handle loading/states.  
**ToDo 3 (Frontend Pages) [todos3.md]:** Implement pages one by one, commit smaller features, and write tests. Verify navigation and UI elements per acceptance criteria.

# 4. Backend – API Routes and Database 

**Goal:** Implement the server-side logic and data models to support the frontend, using Next.js Route Handlers and Prisma.

1. **Prisma Schema:** Update `prisma/schema.prisma` with needed models: `User`, `Project`, `Asset`, `Template`, `BrandKit`, `Character`, `Voice`, `Export`, `SupportTicket`, etc. For example:
   ```prisma
   model Project {
     id        Int      @id @default(autoincrement())
     userId    Int
     name      String
     createdAt DateTime @default(now())
     // ... other fields
     assets    Asset[]
     exports   Export[]
   }
   model Asset { 
     id        Int      @id @default(autoincrement())
     projectId Int?
     userId    Int
     type      String    // "image"/"video"/"audio"
     url       String
   }
   // Define others similarly...
   ```
   (Include foreign keys and indexes where needed.)

2. **Migrations:** Use `npx prisma migrate dev` to generate migrations for the schema changes. Commit the migration files. In CI/CD, use `npx prisma migrate deploy`.

3. **API Route Handlers:**
   - **User APIs:** Registration, login (Better Auth handles most), plus `/api/user` for profile updates.
   - **Projects:** 
     - `GET /api/projects` – list user’s projects (`prisma.project.findMany`).
     - `POST /api/projects` – create new project.
     - `GET /api/projects/{id}` – project details (include assets, exports).
     - `PUT /api/projects/{id}` – update project (name, settings).
   - **Assets:** 
     - `GET /api/assets` – list user’s assets (optional by type).
     - `POST /api/assets` – create (with S3 presigned upload).
     - `DELETE /api/assets/{id}` – remove an asset.
   - **Exports:** 
     - `POST /api/exports` – start an export job (enqueue to `video-export` queue).
     - `GET /api/exports` – list exports.
   - **Support Tickets:** 
     - `POST /api/support` – submit new ticket.
     - `GET /api/support/{id}` – fetch ticket conversation.

   Use Next.js Route Handlers (`app/api/.../route.ts`) as shown in [13] (e.g. `export async function GET(request) { ... }`). Each handler should use Prisma Client to query/update DB.

4. **Queue Integration:** 
   - **Enqueueing Jobs:** In route handlers like `POST /api/exports`, after inserting a DB record, call `await queue.add('export', { exportId: newExport.id })`. Use the `Queue` from BullMQ (as per our scaffolding) to schedule jobs.
   - **Job Events:** Use `QueueEvents` to notify the client (via SSE or polling).

   *Diagram (Figure 3):* Mermaid flow showing UI → Route Handler → BullMQ queue → Worker processing → DB update → UI poll.

5. **Media & Payments:** 
   - **S3 (MinIO) Storage:** Use `@aws-sdk/client-s3` to generate presigned URLs for file upload/download. For example, a `GET /api/assets/upload-url?type=image` returns a presigned URL for S3 bucket.
   - **Payments (if part of user panel):** Mock payment by integration with Razorpay sandbox (or simply stub). For 100% feature parity, implement payment pages (`/app/billing`) and route handlers for webhook (e.g. `POST /api/payments/webhook`). Use official SDK docs for references (Razorpay’s Node docs).

6. **Authentication/Authorization:** Use Better Auth’s middleware/hooks. Ensure all API routes require an authenticated user (except public pages). For admin-only calls, check `user.role`.

7. **Middleware & Error Handling:** 
   - Validate input with Zod schemas. For example:
     ```ts
     import { z } from 'zod';
     const ProjectSchema = z.object({ name: z.string().min(1) });
     const { name } = ProjectSchema.parse(await request.json());
     ```
   - Return proper status codes. Use `NextResponse.json({ error: "..." }, { status: 400 })` for errors (as recommended by Next.js).
   - Add rate limit or logging middleware globally if needed.

**Plan 4 (Backend API) [plan4.md]:** List all new Prisma models and corresponding `npx prisma migrate dev` steps. For each API route (projects, assets, exports, support, etc.), specify the file (e.g. `app/api/projects/route.ts`) and outline the logic and ORM calls.  
**ToDo 4 (Backend API) [todos4.md]:** Implement and test each API handler. Use `curl` or automated tests to verify endpoints (e.g. `curl -X POST http://localhost:3000/api/projects -d '{"name":"MyProj"}'`). Check that DB is updated.

# 5. Worker Generation & Mock Integration

**Goal:** Implement the `worker-generation` to consume queue jobs and call the mock AI API, then store results.

1. **Queue Consumers:** Ensure a BullMQ `Worker` is set up for generation tasks (e.g. queue name `ai-generation`). The scaffolding likely has this. In `worker-generation/index.js` or `.ts`, write job processors:
   ```js
   const worker = new Worker('ai-generation', async job => {
     const { prompt, type, options } = job.data;
     // Call mock API instead of real provider:
     const res = await fetch('http://localhost:3000/api/mock/generate/video', {
       method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer '+API_KEY },
       body: JSON.stringify({ prompt, ...options }),
     });
     const data = await res.json();
     // On success:
     await prisma.jobResult.create({ data: { jobId: job.id, output: data.outputUrls.join(';') } });
   });
   ```
   Use `fetch` (Node 18+) or `axios` to contact local mock API. Ensure the worker’s `.env` has the base URL (`API_BASE=http://localhost:3000`).

2. **Polling and SSE:** For real-time updates, either have the frontend poll `GET /api/mock/status/{jobId}` or use Server-Sent Events. A simple approach is polling via an interval (e.g. every 2s) until `status: completed`. (Refer BullMQ docs: clients typically poll or use a subscribed channel.)

3. **Error Handling in Worker:** If the mock API returns an error status, the worker should:
   - If 429 or 500, retry according to backoff rules (BullMQ’s default retries or custom).
   - If 400 (user error), mark job as failed (`throw new Error(job.error)`).
   - Always log errors to console and send to any monitoring system.

4. **Result Storage:** The worker should save outputs (URLs or base64 data) to:
   - **Database:** Record in a `GenerationResult` table (fields: `id, jobId, outputUrl`) via Prisma.
   - **File Storage:** Alternatively, download any data and put in S3. For simplicity, we can rely on placeholder URLs and not copy.

5. **Integration Testing:** Write a test script that enqueues a job to `ai-generation` and waits for the worker to complete. Verify that the DB has the result and the frontend can fetch it from the API. For example, use `bull-board` or manually check Redis lists (BullMQ guide).

**Plan 5 (Workers) [plan5.md]:** Define how generation workers will call the mock endpoints. List file (e.g. `apps/worker-generation/index.ts`) and show code for adding to queue and processing. Ensure environment config for API base URL.  
**ToDo 5 (Workers) [todos5.md]:** Implement workers for `ai-generation` and `provider-polling`. Test by enqueuing sample jobs and confirming stored outputs.

# 6. Media Processing & Watermark Tools

**Goal:** Complete media post-processing flows and tools (image/video transformations, watermark removal).

1. **Image Processing (worker-media):**
   - Use **Sharp** to implement operations: resize, crop, upsample, background removal (mock), etc.
   - For example, a job with `type: "upscale"` takes an image URL, runs `sharp(input).resize({ width: 2 * width })`, then uploads result to S3 and updates DB.
   - Setup `POST /api/media/image/resize` endpoint to accept an asset ID and target size, enqueue it to `image-processing` queue.

2. **Video Processing (worker-media):**
   - Use **FFmpeg** (installed on the container) via `execa` to do trimming, joining, watermark overlay, subtitle burn-in, etc.
   - Example: a job `type: "trim"` with `start`/`end` times spawns `ffmpeg -i input.mp4 -ss start -to end ...`.
   - Ensure all FFmpeg calls are awaited, and handle large files via streams or `@aws-sdk/lib-storage` for multipart upload.

3. **Watermark Removal Tools:** 
   - If implementing free tools (`/tools/video-watermark-remover`), call the media worker to run some CLI watermark removal (if available) or use OpenCV (outside our scope).
   - Simplify by faking watermark removal: overlay a transparent patch.
   - At minimum, ensure the UI and API exist, even if back-end returns the original image.

4. **Integrations:**
   - **Thumbnails:** After video upload, automatically generate a thumbnail image via Sharp or FFmpeg.
   - **Safe Areas:** Provide feedback if user images (e.g. for ads) might be cut off (simple check: require 100px margin, else warn).
   - **Preview:** After processing, store resulting file in S3 and include its URL in DB.

5. **Testing:** Unit tests for processing functions can use small sample files. For FFmpeg tasks, an integration test can process a known clip and compare length or format.

**Plan 6 (Media Processing) [plan6.md]:** List image and video processing features to implement. For each worker queue (`image-processing`, `video-processing`), specify tasks (e.g. `resize-image`, `trim-video`, `add-subtitles`). Include route to initiate each.  
**ToDo 6 (Media) [todos6.md]:** Implement Sharp transformations and FFmpeg commands. Verify outputs manually and via automated tests (e.g. check file dimensions, duration).

# 7. Business Logic – Credits, Billing, Plans

**Goal:** Mock the billing system and enforce usage limits, since we’re “production parity”.

1. **Credits & Ledger:** 
   - Add a `CreditLedger` table in Prisma to track user credits (plus/minus).
   - API route `POST /api/credits/add` to adjust credits (admins only) and `GET /api/credits/history`.
   - On each generation job enqueue, decrement reserved credits; on completion, charge the user.

2. **Plans & Entitlements:**
   - Define plans (Free, Creator, Pro) and their included credits/storage limits. Store in DB or config.
   - On user creation (Better Auth profile), assign default plan (free trial credits).
   - UI: `/app/billing` pages to show plan, upgrade (calls mock payment).

3. **Mock Payments:**
   - Use Razorpay’s test mode (SDK) or simply stub `/api/payments/checkout` to always succeed.
   - Handle webhooks: `POST /api/payments/webhook` (log event, add credits to user, e.g. 1000 credits for $10).

4. **Invoices:**
   - Generate PDF receipts using **PDFKit** (or HTML-to-PDF). Create route `GET /api/invoices/{id}` to return PDF via S3.
   - Email invoices via `worker-system` (see next).

5. **Tax and KYC Compliance:** 
   - Since this is a mock environment, simply include placeholders in billing pages (e.g. fields for GSTIN, but don’t enforce validation). Reference local regulations for invoice content (company address, tax info).
   - Data retention: Store payment/invoice records at least 7 years (no data purge plan needed now but note it).

**Plan 7 (Billing) [plan7.md]:** Outline credit accounting: `CreditLedger` entries on purchase, generation, refund. List billing endpoints: plan selection, checkout, webhook.  
**ToDo 7 (Billing) [todos7.md]:** Implement credit checks before queuing jobs, add sample data (coupons, credits). Test scenarios: insufficient credits triggers warning, payment adds credits.

# 8. Collaboration, Workspaces & Integration

**Goal:** (Optional advanced features) Team collaboration and third-party integrations.

1. **Workspaces:** If required, add a `Workspace` model in Prisma and allow multiple users in a workspace. For simplicity, this can be deferred (as user panel MVP).
2. **API & SDK Access:** Expose mock endpoints under `/api/sdk/...` or document how to call the same mock AI API from external clients. For now, focus on UI.
3. **Notifications:** Use `worker-system` to send in-app email notifications. For example, on job completion, send user an email (via Mailpit).

**Plan 8 (Collaboration & Integrations) [plan8.md]:** (If included) Describe sharing projects with other users, linking billing across team.  
**ToDo 8 (Collab) [todos8.md]:** Configure Mailpit (in Docker) and test sending a “Job Complete” email. Test referral code page (if implemented).

# 9. Testing, Performance, Security & CI/CD

**Goal:** Verify quality through tests and set up automated pipelines.

1. **Unit Tests:** Use **Vitest** for React components and utility functions. Example: test the Dashboard renders user's name (RTLi).  
2. **Integration Tests:** For APIs, use a testing framework (Vitest or Jest) to spin up a test DB (Postgres container) and run Prisma queries, or mock DB calls.  
3. **E2E Tests:** Use **Playwright** or **Cypress** to simulate user flows (login, generate image, save project).  
4. **Contract Tests:** Define expected JSON schemas for the mock API (using Zod or OpenAPI). Write tests that ensure `/api/mock/generate/image` returns the correct schema.  
5. **Performance Checks:** Run Lighthouse on the deployed frontend. Use `@playwright/test` to measure page load times. Ensure bundle sizes are optimized (e.g. no large libs).  
6. **Accessibility:** Use automated checks (Pa11y, axe) to verify common issues (alt text on images, ARIA labels).  
7. **CI/CD Steps:** In `.github/workflows/ci.yml`:
   - **Checkout** code.
   - **Install** (e.g. `pnpm install`).
   - **Lint**: `pnpm lint` (ESLint rules).
   - **Type Check**: `tsc --noEmit`.
   - **Test**: `pnpm test` (unit) and possibly `pnpm e2e` (playwright).
   - **Build**: `pnpm build` (Next build). This will also run `prisma generate`.
   - **Migrate**: `npx prisma migrate deploy` as shown in [18].  
   - **Seed**: Run any seed script to populate templates or brand kits (e.g. `node prisma/seed.js`).
   - **Deploy**: If on Vercel, skip build; if on DigitalOcean, run `pnpm start`.
   - **Mermaid for CI:** (Figure 4) A flowchart of the above pipeline.

8. **Secrets Management:** Store all keys (DB, AWS, Razorpay) in environment variables (e.g. `.env.local`). Ensure `.env` not in source control. Vercel secrets should be used in production.

9. **Security Checks:** Use security lint tools (e.g. `npm audit`, Snyk CLI) as part of CI. Follow OWASP guidelines: 
   - Validate/sanitize all inputs (we use Zod).
   - Use HTTPS (implied for production deployment).
   - Use HTTPOnly, Secure cookies for sessions (handled by Better Auth).
   - CORS: Only allow necessary origins (front-end and webhooks).

10. **Data Privacy & Retention:** 
    - Explicitly delete user data on request (provide `/app/settings/data` page with GDPR export/delete). For mock API, mention no logs of prompts are kept (since fake).
    - Anonymize logs, encrypt sensitive fields (e.g. API keys not logged).
    - Set S3 lifecycle policies if needed (e.g. delete temp files after 30 days).

11. **Rollback & Monitoring:** 
    - **Databases:** Use `pg_dump` snapshots regularly (e.g. daily). In `worker-system`, schedule a daily dump to S3.
    - **Code:** Tag each release. Use semantic versioning for major changes.
    - **Feature Flags:** If a new feature fails, quickly disable via flags (or comment out routes).
    - **Acceptance Criteria:** Each feature only marked done when all tests pass, lint passes, and manual sanity check completed (local test). For example, “Dashboard shows correct user name” or “Generate returns 3 image URLs with 200 status”.

**Plan 9 (Testing & CI) [plan9.md]:** Enumerate test types and commands (`pnpm test`, `pnpm build` etc), CI steps, and monitoring tasks.  
**ToDo 9 (Testing & CI) [todos9.md]:** Configure GitHub Actions (or similar) YAML per the Prisma and Next.js docs. Add badges to README, run a full pipeline.

# 10. Staging, Rollout & Documentation

**Goal:** Final preparations before production launch and ongoing procedures.

1. **Staging Deployment:** Deploy to a staging environment (e.g. Vercel Preview or DigitalOcean droplet). Test all flows end-to-end with the mock API enabled.

2. **Performance Tuning:** Benchmark with sample data (e.g. 100 users generating images). Optimize Redis memory (BullMQ’s AOF, noeviction), tune Next.js (SWC minify, image optimization disabled if needed).

3. **Security Audit:** Review access logs, run a vulnerability scan (e.g. OWASP ZAP on the staging site). Confirm no credentials are leaked, and that rate limits work.

4. **Rollback Plan:** Document:
   - **Code Rollback:** Git revert to previous tag, re-deploy.
   - **DB Rollback:** If a migration fails, have a SQL dump to restore. Use `prisma migrate reset` in worst-case (will wipe DB).
   - **Service Interruption:** In case Redis or MinIO fail, configure fallback storage or escalate to ops (BullMQ guide suggests persistent Redis and noeviction).
   - Add health checks (e.g. a `/status` route) and auto-restart on crash.

5. **Go/No-Go Criteria:** Each feature has acceptance criteria (from Todos). Only proceed to next release if all Stage N todos are checked and key user flows are verified on staging.

6. **Launch:** Once staging is green, promote to production. Document environment variables, and run `prisma migrate deploy` on the production DB. Monitor logs in Mailpit (for emails) and check that the mock API is still in use (should later be replaced with real providers).

**Plan 10 (Deployment) [plan10.md]:** Outline final checks: staging tests, performance and security reviews, and go-live steps.  
**ToDo 10 (Deployment) [todos10.md]:** Perform a dry-run of deployment (deploy hook, roll back), finalize documentation, and celebrate launching user panel.

# Appendix: Mermaid Flowcharts

```mermaid
flowchart LR
  subgraph Frontend
    A[User Action] --> B{API Endpoint?}
    B -- Generation --> C[Route Handler: /api/generate]
    C --> D[Enqueue BullMQ Job]
    D --> E[BullMQ Queue]
    E -->|Worker picks job| F[Generation Worker]
    F --> G[Calls Mock API]
    G --> H[Mock AI API Response]
    H --> I[Store Result in DB]
    I --> J[Frontend Polls /api/status]
    J --> K[Show Output to User]
  end

style Frontend fill:#EFE,stroke:#333,stroke-width:2px
```

```mermaid
flowchart TD
  subgraph QueueProcessing
    I[Job Enqueued] --> W[Worker Process Job]
    W --> A[Perform Mock API Call]
    A --> B[Save to DB / S3]
    B --> C[Signal Completion]
  end

  subgraph CI
    P[Git Push] --> L[Lint & Tests]
    L --> M[Build App]
    M --> N[Run Migrations (prisma migrate deploy)]
    N --> O[Deploy to Staging]
    O --> Q[Manual QA]
    Q --> R{Pass?}
    R -->|Yes| S[Deploy to Production]
    R -->|No| T[Fix Issues] --> P
  end
```

# References

- **Next.js Route Handlers & APIs:** Official guide on building APIs within Next.js App Router.  
- **Mock API with Next.js:** Example of creating mock data endpoints using Faker and Next.js.  
- **BullMQ Production:** Recommendations for Redis persistence and reconnection handling.  
- **Prisma Migrate:** Use `prisma migrate deploy` in CI to apply database changes.  
- **Vitest Testing:** Setting up Vitest and RTL with Next.js.  
- **OpenAI Error Codes:** Example error codes (401, 429, 500) to model mock errors.  
- **AWS S3 SDK:** Using `@aws-sdk/client-s3` for uploads (AWS docs for examples).  
- **PDF Invoices:** Use PDFKit to generate PDFs (see PDFKit docs).  

The above plan ensures a fully-featured user panel with thorough testing, CI/CD, and compliance measures. All tasks are trackable via the per-stage checklists (`planN.md` and `todosN.md` below).

----

## Stage Plans and TODOs

### Stage 1 – Inventory & Architecture

**plan1.md:**

```markdown
# Stage 1: Codebase Inventory & Architecture

- **Objectives:** Document existing code structure, identify gaps against required user features, and finalize architecture.
- **Tasks:**
  - List all files in `apps/web`, `packages/*`, and `apps/worker-*`.
  - Compare against user feature list (pages & components).
  - Create a gap table (missing pages, missing models/APIs).
  - Diagram overall system (frontend, backend, queues).
  - Set up project scaffolding if not already done (Next.js App Router, Prisma, BullMQ, AWS SDK).
- **Acceptance Criteria:** Gap table completed; architecture diagram validated. All stage-1 tasks marked done.
```

**todos1.md:**

```markdown
- [ ] Run `find apps/web -type f > web-files.txt` and review.
- [ ] Run `find apps/worker-* -type f > workers-files.txt`.
- [ ] Fill gap matrix for user-facing pages (Dashboard, Create, Generators, Projects, etc.).
- [ ] Confirm existence of essential packages (Next.js, Prisma, BullMQ, AWS SDK) in package.json.
- [ ] Draft Mermaid diagram of request/queue flow.
- [ ] Sync with team on plan. 
```

### Stage 2 – Mock AI API

**plan2.md:**

```markdown
# Stage 2: Mock AI API Design & Implementation

- **Objectives:** Design and implement a local mock API to simulate AI generation endpoints.
- **Tasks:**
  - Define endpoints (e.g. `/api/mock/generate/image`, `/api/mock/generate/video`).
  - Specify JSON request/response schemas for each.
  - Implement route handlers in `apps/web/app/api/mock/.../route.ts` using Next.js Route Handlers.
  - Use Faker or static data to return plausible outputs (placeholder image/video URLs).
  - Introduce artificial latency (e.g. `await new Promise(r => setTimeout(r, 500))`).
  - Implement auth check (API key header) and rate limiting middleware.
  - Document error responses (400,401,429,500), citing OpenAI codes as template.
  - Table comparing mock vs real AI API (see Table 1 above).
- **Acceptance Criteria:** All mock endpoints return expected JSON (test via `curl`). Frontend and worker can successfully call them.
```

**todos2.md:**

```markdown
- [ ] Create `app/api/mock/generate/image/route.ts` (POST handler).
- [ ] Create `app/api/mock/generate/video/route.ts`, `/edit/image`, `/edit/video`.
- [ ] Add `GET /api/mock/status/[jobId]/route.ts` for job status.
- [ ] Middleware: verify `Authorization: Bearer MOCK_KEY`.
- [ ] Implement rate limiting (e.g. `rate-limiter-flexible` with Redis).
- [ ] Test each endpoint returns JSON with sample data.
- [ ] Update frontend services to call `/api/mock/generate/...`.
- [ ] Update `worker-generation` to use mock endpoints (via `fetch`).
```

### Stage 3 – Frontend Pages

**plan3.md:**

```markdown
# Stage 3: Frontend – User Pages

- **Objectives:** Build all core user-facing pages using Next.js (App Router) and React components.
- **Tasks:**
  - **Dashboard:** `app/page.tsx` – welcome message, quick actions (e.g. “Create Video”), recent activity list.
  - **Create Hub:** `app/create/page.tsx` – category cards linking to workflows.
  - **Video Generators:** `app/create/video/page.tsx`, sub-routes for text-to-video, etc. Form fields (prompt, style, duration), “Generate” button calls mock API.
  - **Image Generators:** `app/create/image/page.tsx` – form and result display.
  - **Product Ads:** Multi-step under `app/ad-builder` (product info, storyboard, generate scenes, edit).
  - **Audio Studio:** `app/audio/voiceover/page.tsx`, `audio/music/page.tsx`, etc. Use `<audio>` tag to play mock outputs.
  - **Projects:** `app/projects/page.tsx` – list projects; `app/projects/[id]/page.tsx` – project detail with tabs (Generations, Assets, Exports).
  - **Assets:** `app/assets/[type]/page.tsx` – show images/videos/audio in grid, allow delete/download.
  - **Templates:** Public `app/templates/page.tsx` and detail `app/templates/[slug]/page.tsx`; “Use Template” starts a new project.
  - **Brand Kits:** `app/brand-kits/page.tsx` and `app/brand-kits/[id]/page.tsx` for logos/colors.
  - **Editor & Joiner:** `app/editor/[project]/page.tsx`, `app/joiner/[id]/page.tsx` – basic timeline UI (use a simple library or custom).
  - **Export/Download:** `app/exports/page.tsx` – list exports; `app/exports/[id].tsx` detail.
  - **Account & Settings:** `/app/settings/profile`, `/app/settings/security`, etc. Forms to update user info.
  - **Help & Support:** `/help` static page (MDX) and `/app/support` for tickets.
- **Implementation:** Use React components, Tailwind classes. Fetch data from route handlers (use `fetch` in `useEffect` or Next.js server components). Use context or session hook for auth state.
- **Testing:** For each page, write one unit test checking render (e.g. Dashboard contains “Continue” button). Use Vitest+React Testing Library.
```

**todos3.md:**

```markdown
- [ ] Implement Dashboard page (`apps/web/app/page.tsx`) with placeholder text.
- [ ] Implement Create Hub and link cards to `/create/video`, `/create/image`, etc.
- [ ] Implement Video generator form; ensure `onSubmit` calls `/api/mock/generate/video`.
- [ ] Implement Image generator form; test result display.
- [ ] Implement multi-step Ad Builder (`apps/web/app/ad-builder`).
- [ ] Add audio pages; verify mock endpoints are called and audio plays.
- [ ] Add Projects page: fetch projects via `GET /api/projects`.
- [ ] Add Project detail page: tabs for Generations, Assets, Exports.
- [ ] Add Assets pages by type: use Grid layout, fetch assets.
- [ ] Add Templates gallery (hard-code some examples or fetch from DB).
- [ ] Add Brand Kits (UI to add logos/colors).
- [ ] Add Editor/Joiner UI skeleton (allow drag clips).
- [ ] Add Export pages (preset selection, download links).
- [ ] Add Settings pages for profile.
- [ ] For each, write and pass one unit test.
```

### Stage 4 – Backend Services

**plan4.md:**

```markdown
# Stage 4: Backend – Data Models & API Routes

- **Objectives:** Implement database schema (Prisma) and API routes for user features.
- **Tasks:**
  - **Prisma Schema:** Add models:
    - `User` (Better Auth provides)
    - `Project`: id, userId, name, createdAt, etc.
    - `Asset`: id, projectId?, userId, type, url, metadata.
    - `Export`: id, projectId, status, fileUrl.
    - `Template`, `BrandKit`, `Character`, `Voice`, etc.
    - `CreditLedger`, `SupportTicket`, etc.
  - Run `npx prisma migrate dev` to generate migration.
  - **API Routes:**
    - `GET/POST /api/projects` and `/api/projects/[id]`.
    - `GET/POST /api/assets` and `/api/assets/[id]`.
    - `POST /api/exports` (enqueue job) and `GET /api/exports`.
    - `GET/POST /api/support`.
  - Use Next.js handlers (`export async function GET/POST`) as in Next.js docs.
  - Use Prisma Client inside handlers to query/update DB.
  - Add Swagger/OpenAPI docs (optional) or Zod schema validation for requests.
- **Acceptance Criteria:** API endpoints return correct data and update DB. Example: creating a project via `POST /api/projects` returns 201 and row is in database.
```

**todos4.md:**

```markdown
- [ ] Update `prisma/schema.prisma` with Project, Asset, Export, etc.
- [ ] Run `pnpm prisma migrate dev` and commit migration files.
- [ ] Create `app/api/projects/route.ts` (GET, POST handlers).
- [ ] Create `app/api/assets/route.ts` and `app/api/assets/[id]/route.ts`.
- [ ] Create `app/api/exports/route.ts` (enqueues job using BullMQ `queue.add`).
- [ ] Create `app/api/support/route.ts`.
- [ ] Implement presigned URL endpoint for S3 upload (using AWS SDK v3).
- [ ] Write Postman or automated tests for each API (e.g. `curl` or `vitest`).
- [ ] Ensure CORS and JSON parsing are handled.
```

### Stage 5 – Worker Integration

**plan5.md:**

```markdown
# Stage 5: Workers – Generation & Queue Integration

- **Objectives:** Wire up the generation queue and workers to use the mock AI API.
- **Tasks:**
  - **Queue Setup:** Verify `BullMQ` queues are configured (should exist in `packages/queue` or similar).
  - **Enqueue Jobs:** In route handlers (e.g. `/api/exports`), use `Queue` to add jobs with necessary data.
  - **Generation Worker:** In `apps/worker-generation`, write processors:
    - For image/video generation jobs: use `fetch('http://localhost:3000/api/mock/generate/...')` with API key.
    - On response, save `job.result` to the DB via Prisma (or push to `worker-media` if needed).
  - **Provider Polling:** If using an async mock (like returning jobId and requiring status checks), implement polling logic. But since mock can return completed immediately, may skip.
  - **Error/Retry:** Configure retry count (e.g. 3) on worker. Use BullMQ’s `Attempts` or `retryStrategy`.
  - **Testing:** Enqueue a test job and confirm the worker finishes (query DB or check BullMQ event logs).
- **Acceptance Criteria:** A queued “generate video” job results in a stored output URL in the database. Frontend poll shows “completed”.
```

**todos5.md:**

```markdown
- [ ] Verify `worker-generation` is reading correct Redis connection.
- [ ] Implement generator processor for `addVideoGeneration` jobs.
- [ ] In processor, call `await fetch(API_BASE+'/api/mock/generate/video')`.
- [ ] Save output URL to database (e.g. `prisma.asset.create`).
- [ ] Add retry/backoff logic (`attempts: 3` in queue).
- [ ] Test by sending HTTP request to `POST /api/exports` and wait for worker to finish.
```

### Stage 6 – Media & Watermark

**plan6.md:**

```markdown
# Stage 6: Media Processing & Watermark Tools

- **Objectives:** Implement image/video processing tasks using Sharp/FFmpeg and expose free watermark tools.
- **Tasks:**
  - **Worker-Media:** 
    - Implement Sharp-based jobs: resize, crop, background removal (transparent PNG), image upscaling (basic interpolation).
    - Implement FFmpeg jobs: video trim, join (using `ffmpeg -f concat`), re-encode (CRF), add/remove watermark (hard-masked overlay), generate thumbnails.
  - **API Routes:**
    - `POST /api/media/image/resize` (enqueue).
    - `POST /api/media/video/trim`, `/app/video/join`, etc.
    - `POST /api/tools/image-watermark-remover` (accept image upload, return result).
  - **Watermark:** For images, maybe integrate [rembg](https://pypi.org/project/rembg) or similar CLI; for video, skip real AI removal (just blur).
  - **Testing:** Use small sample image/video files in `tests/fixtures` to verify outputs (dimensions, file size).
- **Acceptance Criteria:** Processed outputs saved and accessible. E.g. trimming a 10s video yields a shorter file with correct duration.
```

**todos6.md:**

```markdown
- [ ] Add `image-processing` queue and named jobs in `worker-media`.
- [ ] Sharp jobs: write code for `resize` and test with a sample image.
- [ ] FFmpeg jobs: install ffmpeg in Docker; implement `trim` and test on sample clip.
- [ ] Create `app/api/media/image/resize/route.ts`; ensure it enqueues the job.
- [ ] Implement watermark tool route: accept upload (possibly via presigned URL), run dummy removal, return result URL.
- [ ] Write integration tests calling media endpoints and verifying file properties (`ffprobe` or `sharp` checks).
```

### Stage 7 – Credits & Billing

**plan7.md:**

```markdown
# Stage 7: Credits, Payments & Invoices

- **Objectives:** Implement credit tracking and mock payment flow.
- **Tasks:**
  - **Database:** Add `CreditLedger` model (id, userId, amount, type, timestamp).
  - On job enqueue, reserve credits; on job completion, deduct credits.
  - **API Routes:**
    - `POST /api/credits/add` (admin use) and `GET /api/credits/history`.
    - `GET /api/billing/plans` (return plan info).
    - `POST /api/billing/upgrade` (mock upgrade, add credits).
    - `POST /api/payments/webhook` (simulate Razorpay webhook adding credits).
  - **Invoices:** Use **PDFKit** to generate an invoice PDF (pulling from CreditLedger).
    - Create `GET /api/invoices/{id}` to send PDF (fetch from S3).
  - **Testing:** Simulate a “payment succeeded” webhook and check credits incremented.
- **Acceptance Criteria:** The user’s credit balance updates correctly (e.g. a $1 mock payment adds 100 credits). Invoice PDF downloads with correct fields.
```

**todos7.md:**

```markdown
- [ ] Update Prisma schema: `CreditLedger`, `Plan`, `Subscription`.
- [ ] Implement credit deduction in enqueue logic (`await prisma.creditLedger.create`).
- [ ] Create `app/api/credits/route.ts` (history, add entries).
- [ ] Mock payment: implement `app/api/payments/webhook/route.ts` that adds ledger entry.
- [ ] Use PDFKit to create invoice: `app/api/invoices/[id]/route.ts`.
- [ ] Test credit logic: after mock webhook, `GET /api/credits/history` shows new entry.
- [ ] Verify invoice PDF (download and open).
```

### Stage 8 – Collaboration & Integrations

**plan8.md:**

```markdown
# Stage 8: Collaboration & Integrations

- **Objectives:** (If in scope) Set up workspace sharing and third-party integrations.
- **Tasks:**
  - (Optional) Add `Workspace` model; allow inviting users to workspace with roles.
  - **In-app notifications:** Use `worker-system` to email users on events. For example, on support ticket response or job complete, send email via NodeMailer.
  - **External APIs:** If integrating Slack/WhatsApp, stub those (out of MVP scope).
- **Acceptance Criteria:** Invited user appears in workspace, receives email notification on relevant actions.
```

**todos8.md:**

```markdown
- [ ] If implementing workspaces: add model and API endpoints.
- [ ] Set up Mailpit (in Docker) and test sending an email (via `worker-system` using `nodemailer`).
- [ ] Create sample notifications (e.g. “Your image is ready”) triggered by job completion.
```

### Stage 9 – Testing & Deployment Pipeline

**plan9.md:**

```markdown
# Stage 9: Testing, CI/CD, Security

- **Objectives:** Establish comprehensive tests and automated deployment.
- **Tasks:**
  - **Unit Tests:** Write Vitest tests for components and utilities. (`pnpm test` should run all).
  - **Integration Tests:** For API routes, set up Vitest with an in-memory or test DB.
  - **E2E Tests:** Configure Playwright (`npm create playwright`) with scenarios: login, generate image, download.
  - **Accessibility:** Run `axe-core` on main pages (or use Playwright accessibility testing).
  - **CI Pipeline:** 
    - **Lint:** `pnpm eslint --max-warnings=0`.
    - **Typecheck:** `tsc --noEmit`.
    - **Build:** `pnpm build` (ensures Next.js build passes).
    - **Migrate:** `npx prisma migrate deploy` in release job.
    - **Tests:** Run all tests. Fail CI if any fail.
    - **Deployment:** On push to `main`, deploy to Vercel or run Docker build/push.
  - **Security Scanning:** Add `npm audit` or `snyk test` step.
- **Acceptance Criteria:** CI passes on a clean repo; coverage report available. All tests green.
```

**todos9.md:**

```markdown
- [ ] Set up Vitest with React Testing Library (see Next.js guide).
- [ ] Write tests for at least one page, one API route.
- [ ] Install Playwright and write basic user flow tests (save in `tests/e2e`).
- [ ] Add GitHub Actions workflow file (`.github/workflows/ci.yml`) with steps: checkout, node, install, lint, typecheck, test, build, migrate.
- [ ] Configure secrets (DATABASE_URL, AWS keys) in CI.
- [ ] Run a full pipeline; fix any failures.
- [ ] Add badge URLs to README (e.g. GitHub Actions status).
```

### Stage 10 – Launch & Rollback

**plan10.md:**

```markdown
# Stage 10: Staging, Launch & Monitoring

- **Objectives:** Final checks, deploy to production, and plan for rollback.
- **Tasks:**
  - Deploy to staging. Perform **smoke tests**: try all user flows end-to-end.
  - **Performance audit:** Run Lighthouse or Google PageSpeed on key pages.
  - **Security audit:** Use OWASP ZAP scan on staging site.
  - Finalize **data backup**: set up daily `pg_dump` to S3 and Redis snapshots (AOF enabled).
  - **Rollback procedure:** Document how to revert code (git tags) and DB (restore SQL dump). Ensure `prisma migrate reset` can be used safely on staging.
  - Create **runbook**: Monitoring (e.g. logs on Vercel, alerts if API errors spike).
  - Mark all stage checklists complete and prepare a release notes.
- **Acceptance Criteria:** Staging passes all checks; launch is scheduled. Runbook approved.
```

**todos10.md:**

```markdown
- [ ] Deploy to staging (Vercel or Cloud server); run `prisma migrate deploy`.
- [ ] Execute manual test plan covering main flows; log any issues.
- [ ] Run Lighthouse on home and editor pages; address any critical issues.
- [ ] Run a security scan (Snyk or OWASP ZAP) and fix any high-severity findings.
- [ ] Configure automated daily backups: `worker-system` job using `pg_dump` + `redis-cli BGSAVE`.
- [ ] Prepare rollback plan document. Practice DB restore with a test snapshot.
- [ ] Get stakeholder sign-off for launch.
```

