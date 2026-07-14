# ISS AI Media Platform — Route and File Migration Matrix

## Public routes

| Route | Current state | Target | Primary files |
|---|---|---|---|
| `/` | Generic revenue-operations marketing renderer | AI media conversion homepage | `src/app/page.tsx`, `components/marketing/*` |
| `/features` | Generic renderer | Workflow-led features story | `(public)/features/page.tsx` |
| `/solutions` | Generic renderer | Solution index | `(public)/solutions/page.tsx` |
| `/solutions/[slug]` | Missing | Industry/role-specific pages | New dynamic route |
| `/models` | Missing | Model catalog and comparison | New route |
| `/templates` | Occupied by authenticated page | Public marketplace | Move app route to `/app/templates`, create public route |
| `/tools` | Occupied by authenticated page | Public free-tool index | Move app route to `/app/tools`, create public route |
| `/tools/[slug]` | Missing | SEO tool pages | New dynamic route |
| `/pricing` | Generic renderer | Plan comparison + usage calculator | Existing route replacement |
| `/customers` | Generic renderer | Case-study index | Existing route replacement |
| `/customers/[slug]` | Missing | Case-study detail | New route |
| `/enterprise` | Missing | Enterprise sales and trust | New route |
| `/integrations` | Generic renderer | Categorized directory | Existing route replacement |
| `/resources` | Generic renderer | Resource hub | Existing route replacement |
| `/resources/[slug]` | Missing | Resource detail | New route |
| `/blog` | Generic renderer | Editorial index | Existing route replacement |
| `/blog/[slug]` | Missing | Article page | New route |
| `/trust` | Missing | Security and privacy | New route |
| `/status` | Missing | Service status | New route |
| `/about` | Generic renderer | Mission and responsible AI | Existing route replacement |
| `/contact` | Generic renderer | Routed inquiry experience | Existing route replacement |

## Authentication and purchase routes

| Route | Current state | Target |
|---|---|---|
| `/login` | Exists | Premium split auth layout |
| `/signup` | Exists | Minimum-friction signup |
| `/forgot-password` | Exists | Focused recovery |
| `/reset-password` | Exists | Secure reset and session options |
| `/verification` | Exists | Verification/resend/change email |
| `/onboarding` | Exists | Goal → defaults → first project/result |
| `/two-factor` | Missing | OTP/recovery/trusted device |
| `/invite/[token]` | Missing | Workspace invitation context |
| `/account-restricted` | Missing | Restriction reason and appeal |
| `/checkout` | Missing | Transparent plan checkout |
| `/purchase/success` | Missing | Unlock summary and continue project |

## Customer routes

| Current | Canonical target | Target experience |
|---|---|---|
| `/dashboard` | `/app` | Lifecycle-aware home |
| `/create` | `/app/create` | Task-first create hub |
| — | `/app/create/image` | Image studio |
| — | `/app/create/video` | Video studio |
| — | `/app/create/product-ad` | Product campaign builder |
| — | `/app/create/director` | Long-video director |
| — | `/app/create/joiner` | Smart clip joiner |
| — | `/app/create/watermark` | Visible watermark workflow |
| — | `/app/create/voiceover` | Voiceover studio |
| — | `/app/editor/[projectId]` | Native editor |
| `/projects` | `/app/projects` | Project library |
| `/projects/[projectId]` | `/app/projects/[projectId]` | Project workspace |
| `/assets` | `/app/assets` | Visual asset library |
| `/templates` | `/app/templates` | Saved/recommended templates |
| `/brand-kits` | `/app/brand` | Brand kit and compliance |
| — | `/app/products` | Product library |
| — | `/app/characters` | Character library |
| — | `/app/voices` | Voice library |
| — | `/app/jobs` | Job history and recovery |
| — | `/app/exports` | Export center |
| — | `/app/analytics` | Actionable performance insights |
| — | `/app/team` | Team workspace |
| — | `/app/notifications` | Notification center |
| `/billing` | `/app/billing` | Plans, credits, methods, invoices, ledger |
| `/settings` | `/app/settings` | Complete account/security settings |
| `/help` | `/app/help` | Help, tickets and contextual support |

## Admin routes

| Group | Routes |
|---|---|
| Overview | `/admin`, `/admin/live` |
| People | `/admin/users`, `/admin/workspaces`, `/admin/roles`, `/admin/invitations` |
| AI Operations | `/admin/providers`, `/admin/models`, `/admin/routing`, `/admin/jobs`, `/admin/jobs/[jobId]`, `/admin/queues`, `/admin/workers` |
| Business | `/admin/pricing`, `/admin/plans`, `/admin/subscriptions`, `/admin/credits`, `/admin/payments`, `/admin/invoices`, `/admin/refunds`, `/admin/reconciliation` |
| Content/Media | `/admin/projects`, `/admin/media`, `/admin/storage`, `/admin/templates`, `/admin/cms`, `/admin/seo` |
| Trust/Support | `/admin/moderation`, `/admin/abuse`, `/admin/appeals`, `/admin/support`, `/admin/security`, `/admin/compliance`, `/admin/audit-log` |
| Growth | `/admin/analytics`, `/admin/promotions`, `/admin/referrals`, `/admin/affiliates`, `/admin/notifications` |
| Platform | `/admin/api`, `/admin/webhooks`, `/admin/infrastructure`, `/admin/backups`, `/admin/incidents`, `/admin/settings` |

## Component ownership

| Layer | Ownership |
|---|---|
| `packages/ui` | Pure reusable primitives, tokens and base styles |
| `applications/web/src/components/shells` | Global app/public/admin/editor shells |
| `applications/web/src/components/marketing` | Reusable public-site sections |
| `applications/web/src/components/customer` | Customer-composed components |
| `applications/web/src/components/admin` | Admin-composed components |
| Route folders | Route-specific flows and client state |
| `applications/web/src/content` | Typed marketing, auth, state and upgrade copy |
