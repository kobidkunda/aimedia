# Complete Admin Pages Required

Recommended admin base route:

```text
/admin
```

The full platform should have approximately **55–70 admin pages**, grouped into the modules below.

---

# 1. Admin Dashboard

| Route                  | Page               | Main features                                                                               |
| ---------------------- | ------------------ | ------------------------------------------------------------------------------------------- |
| `/admin`               | Main dashboard     | Revenue, users, generations, API cost, profit, queue status, failures, storage, conversions |
| `/admin/live`          | Live operations    | Running jobs, queued jobs, worker status, provider health, active users                     |
| `/admin/analytics`     | Business analytics | Revenue trends, model usage, customer conversion, retention, country and device analytics   |
| `/admin/profitability` | Profit dashboard   | Revenue minus API cost, payment fees, refunds, infrastructure cost, gross margin            |
| `/admin/system-health` | System overview    | PostgreSQL, Redis, MinIO, workers, disk, CPU, memory and network health                     |

## Dashboard widgets

* Revenue today
* Revenue this month
* API cost today
* Gross profit
* Active subscriptions
* Credits sold
* Credits consumed
* Generations completed
* Generations failed
* Average generation time
* Most-used models
* Most-profitable models
* Current queue depth
* Worker health
* Storage usage
* Failed payments
* Refund amount
* New users
* Paid conversion rate
* Top countries
* Recent alerts

---

# 2. User Management

| Route                           | Page             | Main features                                                    |
| ------------------------------- | ---------------- | ---------------------------------------------------------------- |
| `/admin/users`                  | User list        | Search, filter, sort, export, status and account type            |
| `/admin/users/[id]`             | User details     | Profile, credits, projects, payments, generations and activity   |
| `/admin/users/[id]/credits`     | User credits     | Balance, ledger, manual adjustment and refund                    |
| `/admin/users/[id]/generations` | User generations | All jobs, cost, status, outputs and failures                     |
| `/admin/users/[id]/payments`    | User payments    | Transactions, invoices, refunds and chargebacks                  |
| `/admin/users/[id]/projects`    | User projects    | View projects, files, outputs and storage usage                  |
| `/admin/users/[id]/security`    | User security    | Sessions, devices, IPs, login history and account locks          |
| `/admin/users/[id]/moderation`  | User moderation  | Warnings, reports, restrictions, bans and review history         |
| `/admin/users/banned`           | Banned users     | Ban reason, duration, appeal and reinstatement                   |
| `/admin/users/segments`         | User segments    | Free users, creators, agencies, high spenders and inactive users |

## User actions

* Create user
* Edit user
* Verify email
* Reset password
* Send reset link
* Disable account
* Temporarily suspend
* Permanently ban
* Restrict generations
* Restrict specific models
* Add credits
* Remove credits
* Grant subscription
* Cancel subscription
* Impersonate user with audit logging
* Export user data
* Delete user data
* View consent records
* View abuse history

---

# 3. Roles and Permissions

| Route                     | Page              | Main features                                   |
| ------------------------- | ----------------- | ----------------------------------------------- |
| `/admin/roles`            | Roles             | Create and manage admin roles                   |
| `/admin/roles/[id]`       | Role details      | Assign granular permissions                     |
| `/admin/admin-users`      | Admin users       | Create and manage administrative users          |
| `/admin/admin-users/[id]` | Admin profile     | Role, access history and restrictions           |
| `/admin/permissions`      | Permission matrix | Page and action-level permission management     |
| `/admin/audit-log`        | Audit logs        | Every admin action with before-and-after values |

## Recommended admin roles

| Role              | Access                                      |
| ----------------- | ------------------------------------------- |
| Super Admin       | Full access                                 |
| Operations Admin  | Jobs, workers, providers and system health  |
| Billing Admin     | Payments, credits, refunds and invoices     |
| Support Admin     | Users, tickets, jobs and limited refunds    |
| Moderation Admin  | Prompts, uploads, reports and bans          |
| Content Admin     | SEO, CMS, pages, templates and translations |
| Marketing Admin   | Coupons, referrals, ads and analytics       |
| Read-only Auditor | View-only access                            |

---

# 4. AI Provider Management

| Route                               | Page              | Main features                                        |
| ----------------------------------- | ----------------- | ---------------------------------------------------- |
| `/admin/providers`                  | Provider list     | All external AI API providers                        |
| `/admin/providers/new`              | Add provider      | Base URL, API key, headers and authentication        |
| `/admin/providers/[id]`             | Provider details  | Configuration, limits, health and models             |
| `/admin/providers/[id]/credentials` | Credentials       | Encrypted keys, rotation and testing                 |
| `/admin/providers/[id]/health`      | Provider health   | Availability, latency, errors and outages            |
| `/admin/providers/[id]/usage`       | Provider usage    | Requests, cost, failures and performance             |
| `/admin/providers/[id]/logs`        | Provider logs     | Request and response logs with sensitive data masked |
| `/admin/providers/[id]/webhooks`    | Provider webhooks | Callback URL, secret, delivery and retries           |
| `/admin/providers/failover`         | Failover rules    | Primary and backup provider routing                  |
| `/admin/providers/spending-limits`  | Spending controls | Daily, monthly and per-job limits                    |

## Provider configuration fields

* Provider name
* Provider code
* Base API URL
* Authentication type
* API key
* API secret
* Custom headers
* Organization ID
* Request timeout
* Polling interval
* Retry count
* Webhook secret
* Supported regions
* Enabled/disabled
* Priority
* Daily spending cap
* Monthly spending cap
* Maximum concurrent jobs
* Rate limit
* Health-check endpoint
* Failover provider
* Maintenance status

---

# 5. AI Model Management

| Route                            | Page                     | Main features                                         |
| -------------------------------- | ------------------------ | ----------------------------------------------------- |
| `/admin/models`                  | Model list               | All text, image, video and audio models               |
| `/admin/models/new`              | Add model                | Configure model and endpoint                          |
| `/admin/models/[id]`             | Model details            | Capabilities, input options and pricing               |
| `/admin/models/[id]/schema`      | Request schema           | Configurable API request template                     |
| `/admin/models/[id]/mapping`     | Response mapping         | Map job ID, status and output fields                  |
| `/admin/models/[id]/pricing`     | Model pricing            | Provider cost, customer credits and margin            |
| `/admin/models/[id]/presets`     | Model presets            | Resolution, duration, style and quality presets       |
| `/admin/models/[id]/tests`       | Model tests              | Test generation and inspect response                  |
| `/admin/models/[id]/performance` | Performance              | Success rate, speed, user ratings and profitability   |
| `/admin/model-routing`           | Smart model routing      | Route requests by quality, price, speed or capability |
| `/admin/model-comparison`        | Comparison configuration | Models available in side-by-side comparison           |

## Model configuration features

* Display name
* Internal name
* Provider model ID
* Model category
* Text-to-image
* Image-to-image
* Text-to-video
* Image-to-video
* Video-to-video
* Lip sync
* Upscaling
* Native audio
* Reference images
* Reference videos
* Supported durations
* Resolutions
* Aspect ratios
* FPS options
* Input size limits
* Output format
* Request template
* Response mapping
* Pricing formula
* Credit charge
* Minimum margin
* Queue priority
* Commercial-use status
* Country restrictions
* Model visibility
* Beta flag
* Maintenance mode

---

# 6. Pricing and Credit Management

| Route                        | Page                 | Main features                                   |
| ---------------------------- | -------------------- | ----------------------------------------------- |
| `/admin/pricing`             | Pricing overview     | Plans, credits and model pricing                |
| `/admin/pricing/models`      | Model credit pricing | Credits charged per generation                  |
| `/admin/pricing/formulas`    | Cost formulas        | Per second, request, token, image or resolution |
| `/admin/credit-packages`     | Credit packs         | Create top-up packs                             |
| `/admin/credit-ledger`       | Global credit ledger | Every credit movement                           |
| `/admin/credit-adjustments`  | Manual adjustments   | Add or remove user credits                      |
| `/admin/promotional-credits` | Promotional credits  | Welcome, referral and campaign credits          |
| `/admin/credit-expiry`       | Credit expiry        | Expiration policies                             |
| `/admin/margin-rules`        | Margin protection    | Minimum markup and emergency price controls     |

## Pricing protections

* Minimum gross margin
* Currency conversion buffer
* Provider price-change warning
* Prevent below-cost generation
* Automatic credit-price calculation
* Manual override
* Promotional pricing period
* Country-based pricing
* Subscription discount
* Model-specific markup
* User-specific enterprise pricing

---

# 7. Plans and Subscriptions

| Route                       | Page                 | Main features                                    |
| --------------------------- | -------------------- | ------------------------------------------------ |
| `/admin/plans`              | Plan list            | Free, Creator, Pro and Agency plans              |
| `/admin/plans/new`          | Create plan          | Price, limits, credits and features              |
| `/admin/plans/[id]`         | Plan details         | Edit features and billing settings               |
| `/admin/subscriptions`      | Subscriptions        | Active, trial, expired and cancelled             |
| `/admin/subscriptions/[id]` | Subscription details | Billing history, limits and status               |
| `/admin/trials`             | Trials               | Free trial duration and credit grants            |
| `/admin/plan-entitlements`  | Feature entitlements | Features available per plan                      |
| `/admin/usage-limits`       | Plan limits          | Storage, projects, exports and generation limits |

## Plan configuration

* Monthly price
* Annual price
* Currency
* Included credits
* Storage limit
* Project limit
* Export resolution
* Model access
* Queue priority
* Team size
* Brand-kit limit
* API access
* Watermark status
* Ads enabled/disabled
* Commercial-use rights
* Carry-over credits
* Overage pricing
* Trial eligibility

---

# 8. Payment Management

| Route                          | Page                  | Main features                                |
| ------------------------------ | --------------------- | -------------------------------------------- |
| `/admin/payments`              | Payment list          | Successful, pending and failed payments      |
| `/admin/payments/[id]`         | Payment details       | Gateway data, invoice, user and credits      |
| `/admin/payment-gateways`      | Gateway configuration | Razorpay, Cashfree, Stripe or others         |
| `/admin/refunds`               | Refund management     | Full and partial refunds                     |
| `/admin/chargebacks`           | Chargebacks           | Disputes and evidence                        |
| `/admin/failed-payments`       | Failed payments       | Retry, notify user and inspect reason        |
| `/admin/payout-reconciliation` | Reconciliation        | Match gateway payments with internal records |
| `/admin/currencies`            | Currency settings     | INR, USD and conversion rules                |
| `/admin/tax-settings`          | Tax configuration     | GST and international tax display            |

## Payment actions

* Verify payment
* Retry payment
* Add credits manually
* Refund payment
* Partial refund
* Cancel refund
* View gateway response
* Download receipt
* Generate invoice
* Mark payment suspicious
* Suspend user
* Add internal note

---

# 9. Invoice Management

| Route                       | Page                  | Main features                       |
| --------------------------- | --------------------- | ----------------------------------- |
| `/admin/invoices`           | Invoice list          | Search, filter, download and resend |
| `/admin/invoices/[id]`      | Invoice details       | Customer, items, taxes and payment  |
| `/admin/invoices/settings`  | Invoice configuration | Company information and numbering   |
| `/admin/invoices/templates` | Invoice template      | Layout, logo, footer and terms      |
| `/admin/credit-notes`       | Credit notes          | Refund and cancellation documents   |

## Invoice settings

* Company name
* Address
* GSTIN
* Email
* Phone
* Invoice prefix
* Numbering sequence
* Financial-year reset
* Currency
* GST rates
* Footer text
* Terms
* Logo
* Signature
* PDF generation
* Automatic email
* Manual resend

---

# 10. Generation Job Management

| Route                   | Page             | Main features                               |
| ----------------------- | ---------------- | ------------------------------------------- |
| `/admin/jobs`           | All jobs         | Search, filter and inspect every generation |
| `/admin/jobs/queued`    | Queued jobs      | Priority, wait time and queue position      |
| `/admin/jobs/running`   | Running jobs     | Progress, worker and provider               |
| `/admin/jobs/completed` | Completed jobs   | Cost, output and processing time            |
| `/admin/jobs/failed`    | Failed jobs      | Error, retry and refund status              |
| `/admin/jobs/cancelled` | Cancelled jobs   | User or system cancellations                |
| `/admin/jobs/stuck`     | Stuck jobs       | Jobs exceeding expected duration            |
| `/admin/jobs/[id]`      | Job details      | Full lifecycle, inputs, outputs and costs   |
| `/admin/job-retries`    | Retry management | Automatic and manual retry policies         |
| `/admin/job-refunds`    | Job refunds      | Failed-job credit refunds                   |

## Job detail page

* Job ID
* User
* Project
* Model
* Provider
* Prompt
* Input files
* Output files
* Submitted time
* Start time
* Completion time
* Queue duration
* Generation duration
* Provider request ID
* Request payload
* Response payload
* Raw provider cost
* Customer credit charge
* Gross margin
* Retry history
* Worker
* Error details
* Moderation decision
* Refund status
* Download result
* Retry job
* Cancel job
* Refund credits
* Mark resolved

---

# 11. Queue and Worker Management

| Route                  | Page             | Main features                            |
| ---------------------- | ---------------- | ---------------------------------------- |
| `/admin/queues`        | Queue overview   | Queue depth, rate and failures           |
| `/admin/queues/[name]` | Queue details    | Waiting, active, delayed and failed jobs |
| `/admin/workers`       | Worker overview  | Worker status, capacity and heartbeat    |
| `/admin/workers/[id]`  | Worker detail    | CPU, memory, current job and logs        |
| `/admin/schedules`     | Scheduled jobs   | Cleanup, health checks and billing jobs  |
| `/admin/retries`       | Retry policies   | Job retry rules and backoff              |
| `/admin/dead-letter`   | Dead-letter jobs | Permanently failed jobs                  |

## Queue actions

* Pause queue
* Resume queue
* Drain queue
* Retry failed
* Remove failed
* Change priority
* Move job
* Cancel job
* Scale worker count
* Disable worker
* Restart worker
* View worker logs

---

# 12. Project and Media Management

| Route                        | Page              | Main features                               |
| ---------------------------- | ----------------- | ------------------------------------------- |
| `/admin/projects`            | Project list      | User projects, size and status              |
| `/admin/projects/[id]`       | Project details   | Assets, generations and exports             |
| `/admin/media`               | Media library     | All uploads and generated files             |
| `/admin/media/[id]`          | Media details     | Metadata, owner and storage location        |
| `/admin/storage`             | Storage dashboard | Usage by bucket, user and file type         |
| `/admin/storage/buckets`     | Bucket management | Uploads, generated, thumbnails and invoices |
| `/admin/storage/cleanup`     | Cleanup policies  | Expiry and deletion rules                   |
| `/admin/storage/orphans`     | Orphan files      | Files without database records              |
| `/admin/storage/large-files` | Large files       | Identify excessive storage use              |

## Media actions

* Preview
* Download
* Delete
* Quarantine
* Move bucket
* Extend expiry
* Make permanent
* Recreate thumbnail
* Reprocess metadata
* View checksum
* View owner
* View related project
* Scan for malware

---

# 13. Watermark Tool Administration

| Route                         | Page               | Main features                         |
| ----------------------------- | ------------------ | ------------------------------------- |
| `/admin/watermarks`           | Watermark profiles | Supported visible watermark variants  |
| `/admin/watermarks/new`       | Add profile        | Alpha map, dimensions and placement   |
| `/admin/watermarks/[id]`      | Profile details    | Versions, samples and detection rules |
| `/admin/watermarks/tests`     | Regression testing | Test removal against sample files     |
| `/admin/watermarks/reports`   | Detection failures | User-submitted unsupported samples    |
| `/admin/watermarks/changelog` | Profile changelog  | Publish support updates               |

## Watermark profile fields

* Profile name
* Generator
* Model family
* Image/video
* Width and height
* Placement
* Margin
* Alpha map
* Detection threshold
* Supported resolutions
* Supported orientations
* First observed date
* Legacy/current status
* Enabled status
* Regression samples
* Version history

---

# 14. Media Processing Configuration

| Route                      | Page                  | Main features                           |
| -------------------------- | --------------------- | --------------------------------------- |
| `/admin/media-presets`     | Processing presets    | Video, image and audio presets          |
| `/admin/video-presets`     | Video settings        | Codec, CRF, resolution and FPS          |
| `/admin/image-presets`     | Image settings        | Format, quality and dimensions          |
| `/admin/audio-presets`     | Audio settings        | Codec, bitrate and loudness             |
| `/admin/export-presets`    | Social exports        | Reels, Shorts, square and landscape     |
| `/admin/subtitle-presets`  | Subtitle styles       | Font, position and animation            |
| `/admin/overlay-presets`   | Logo and CTA overlays | Branding layouts                        |
| `/admin/processing-limits` | Processing limits     | File size, duration and concurrent jobs |

---

# 15. Prompt and Template Management

| Route                         | Page                    | Main features                    |
| ----------------------------- | ----------------------- | -------------------------------- |
| `/admin/prompts`              | Prompt templates        | Reusable generation prompts      |
| `/admin/prompts/[id]`         | Prompt details          | Variables, models and categories |
| `/admin/storyboard-templates` | Storyboards             | Scene templates                  |
| `/admin/ad-templates`         | Advertisement templates | Product-ad structures            |
| `/admin/video-templates`      | Video templates         | Intros, outros and layouts       |
| `/admin/template-categories`  | Template categories     | Organize templates               |
| `/admin/template-performance` | Template performance    | Usage, completion and conversion |

## Template features

* Template name
* Category
* Description
* Preview
* Supported models
* Required inputs
* Prompt structure
* Negative prompt
* Scene count
* Duration
* Aspect ratio
* Language
* Industry
* Paid/free status
* Featured status
* Usage count
* Success rate

---

# 16. Brand, Character and Product Libraries

| Route                    | Page               | Main features                        |
| ------------------------ | ------------------ | ------------------------------------ |
| `/admin/brand-kits`      | Brand kits         | User brands and assets               |
| `/admin/characters`      | Character profiles | Reference images and identity data   |
| `/admin/products`        | Product profiles   | Product images, packaging and labels |
| `/admin/voices`          | Voice profiles     | Licensed and user-authorized voices  |
| `/admin/consent-records` | Consent records    | Face and voice authorization         |

## Administrative controls

* View records
* Remove prohibited assets
* Disable voice
* Disable character
* Verify consent
* Require additional consent
* Delete unauthorized likeness
* Suspend related projects
* Add internal review note

---

# 17. Moderation and Safety

| Route                         | Page                 | Main features                        |
| ----------------------------- | -------------------- | ------------------------------------ |
| `/admin/moderation`           | Moderation dashboard | Pending, approved and rejected items |
| `/admin/moderation/prompts`   | Prompt moderation    | Review flagged prompts               |
| `/admin/moderation/uploads`   | Upload moderation    | Review flagged images and videos     |
| `/admin/moderation/outputs`   | Output moderation    | Review generated results             |
| `/admin/moderation/reports`   | User reports         | Abuse reports and appeals            |
| `/admin/moderation/rules`     | Moderation rules     | Keywords, categories and actions     |
| `/admin/moderation/blocklist` | Blocklists           | People, terms, hashes and domains    |
| `/admin/moderation/allowlist` | Allowlists           | Approved exceptions                  |
| `/admin/moderation/appeals`   | Appeals              | User appeals and outcomes            |

## Moderation actions

* Approve
* Reject
* Quarantine
* Delete
* Warn user
* Restrict user
* Suspend account
* Ban account
* Refund credits
* Preserve evidence
* Escalate
* Add moderation note
* Require proof of consent

---

# 18. Support Management

| Route                         | Page              | Main features                          |
| ----------------------------- | ----------------- | -------------------------------------- |
| `/admin/support`              | Support dashboard | Ticket volume and response time        |
| `/admin/support/tickets`      | Ticket list       | Open, pending and resolved tickets     |
| `/admin/support/tickets/[id]` | Ticket details    | Conversation, user and related jobs    |
| `/admin/support/macros`       | Saved replies     | Reusable support responses             |
| `/admin/support/categories`   | Ticket categories | Billing, generation, account and abuse |
| `/admin/support/sla`          | SLA configuration | Priority and response targets          |
| `/admin/feedback`             | User feedback     | Feature requests and ratings           |
| `/admin/sample-submissions`   | Problem samples   | Failed watermark or generation samples |

---

# 19. Abuse, Legal and Compliance

| Route                      | Page                 | Main features                              |
| -------------------------- | -------------------- | ------------------------------------------ |
| `/admin/abuse-reports`     | Abuse reports        | Fraud, impersonation and harmful use       |
| `/admin/copyright`         | Copyright complaints | DMCA and infringement reports              |
| `/admin/legal-requests`    | Legal requests       | Government or legal correspondence         |
| `/admin/data-requests`     | Privacy requests     | Export and deletion requests               |
| `/admin/consents`          | Consent management   | Face, voice and media consent              |
| `/admin/policies`          | Policy versions      | Terms, privacy and acceptable-use versions |
| `/admin/policy-acceptance` | Acceptance records   | Which user accepted which version          |

---

# 20. CMS and SEO

| Route                          | Page             | Main features                     |
| ------------------------------ | ---------------- | --------------------------------- |
| `/admin/content/pages`         | Static pages     | Landing pages and legal pages     |
| `/admin/content/blog`          | Blog posts       | SEO articles and guides           |
| `/admin/content/faqs`          | FAQ management   | Product and support FAQs          |
| `/admin/content/changelog`     | Changelog        | Model and feature updates         |
| `/admin/content/announcements` | Announcements    | Site banners and notices          |
| `/admin/seo`                   | SEO dashboard    | Titles, descriptions and indexing |
| `/admin/seo/redirects`         | Redirects        | 301 and 302 redirects             |
| `/admin/seo/sitemap`           | Sitemap          | Page inclusion and regeneration   |
| `/admin/seo/schema`            | Structured data  | FAQ, product and article schema   |
| `/admin/seo/keywords`          | Keyword tracking | Target pages and search terms     |
| `/admin/localization`          | Languages        | Translations and locale settings  |

## CMS page settings

* Slug
* Title
* Meta title
* Meta description
* Canonical URL
* Open Graph image
* Content
* Schema markup
* Index/noindex
* Publish date
* Author
* Language
* Redirect
* Featured status

---

# 21. Marketing and Promotions

| Route                    | Page                 | Main features                        |
| ------------------------ | -------------------- | ------------------------------------ |
| `/admin/coupons`         | Coupon management    | Percentage, fixed and credit coupons |
| `/admin/campaigns`       | Marketing campaigns  | Offers and promotions                |
| `/admin/referrals`       | Referral programme   | Credits and cash rewards             |
| `/admin/affiliates`      | Affiliate programme  | Partners, commissions and payouts    |
| `/admin/landing-pages`   | Campaign pages       | Promotional landing-page management  |
| `/admin/banners`         | Site banners         | Announcements and offers             |
| `/admin/email-campaigns` | Email campaigns      | User segments and templates          |
| `/admin/notifications`   | In-app notifications | Broadcast and targeted messages      |

---

# 22. Advertisement Management

| Route                    | Page                    | Main features                   |
| ------------------------ | ----------------------- | ------------------------------- |
| `/admin/ads`             | Advertisement dashboard | Revenue, impressions and clicks |
| `/admin/ads/placements`  | Ad placements           | Define page and location        |
| `/admin/ads/networks`    | Ad networks             | AdSense and direct sponsors     |
| `/admin/ads/campaigns`   | Direct campaigns        | Sponsors, dates and creatives   |
| `/admin/ads/creatives`   | Ad creatives            | Images, scripts and links       |
| `/admin/ads/exclusions`  | Ad exclusions           | Paid users and sensitive pages  |
| `/admin/ads/performance` | Performance             | RPM, CTR and revenue            |

## Advertisement protections

* Never place ads beside upload buttons
* Never place ads beside download buttons
* Disable ads in paid plans
* Disable ads in admin
* Disable ads on billing pages
* Disable ads on moderation pages
* Frequency caps
* Country targeting
* Device targeting
* Start/end date
* Sponsor disclosures

---

# 23. API and Developer Management

| Route                       | Page              | Main features                       |
| --------------------------- | ----------------- | ----------------------------------- |
| `/admin/api-clients`        | API clients       | Customer API applications           |
| `/admin/api-keys`           | API keys          | Issue, revoke and rotate keys       |
| `/admin/api-usage`          | API usage         | Requests, cost and limits           |
| `/admin/api-pricing`        | API pricing       | Per request and credit pricing      |
| `/admin/webhooks`           | Outgoing webhooks | Customer webhook configuration      |
| `/admin/webhook-deliveries` | Webhook logs      | Delivery attempts and retries       |
| `/admin/sdk-settings`       | SDK configuration | Versions and supported capabilities |

---

# 24. Integration Management

| Route                           | Page              | Main features                         |
| ------------------------------- | ----------------- | ------------------------------------- |
| `/admin/integrations`           | Integrations list | Payments, SMTP, storage and analytics |
| `/admin/integrations/payment`   | Payment gateways  | Credentials and webhook status        |
| `/admin/integrations/email`     | SMTP settings     | Sender, credentials and testing       |
| `/admin/integrations/storage`   | Storage settings  | MinIO and S3 configuration            |
| `/admin/integrations/analytics` | Analytics         | GA4, pixels and internal tracking     |
| `/admin/integrations/social`    | Social platforms  | Publishing integrations               |
| `/admin/integrations/whatsapp`  | WhatsApp          | Notifications and media delivery      |

---

# 25. General Platform Settings

| Route                            | Page                  | Main features                             |
| -------------------------------- | --------------------- | ----------------------------------------- |
| `/admin/settings/general`        | General settings      | Name, URL, timezone and locale            |
| `/admin/settings/branding`       | Branding              | Logo, colours, favicon and email branding |
| `/admin/settings/authentication` | Authentication        | Login methods and password policy         |
| `/admin/settings/registration`   | Registration          | Open, invite-only and trial rules         |
| `/admin/settings/uploads`        | Upload settings       | Formats, size and retention               |
| `/admin/settings/security`       | Security              | Sessions, IP rules and headers            |
| `/admin/settings/rate-limits`    | Rate limiting         | User, IP and endpoint limits              |
| `/admin/settings/features`       | Feature flags         | Enable or disable features                |
| `/admin/settings/maintenance`    | Maintenance mode      | Full or partial shutdown                  |
| `/admin/settings/notifications`  | Notification settings | Email and in-app defaults                 |
| `/admin/settings/localization`   | Locale settings       | Languages, dates and currencies           |

---

# 26. Infrastructure Administration

| Route                            | Page                     | Main features                          |
| -------------------------------- | ------------------------ | -------------------------------------- |
| `/admin/infrastructure`          | Infrastructure dashboard | Services and resource usage            |
| `/admin/infrastructure/postgres` | PostgreSQL status        | Connections, storage and health        |
| `/admin/infrastructure/redis`    | Redis status             | Memory, queues and key metrics         |
| `/admin/infrastructure/minio`    | MinIO status             | Buckets, objects and disk usage        |
| `/admin/infrastructure/workers`  | Worker health            | Status and capacity                    |
| `/admin/infrastructure/storage`  | Disk usage               | Free space and growth                  |
| `/admin/infrastructure/backups`  | Backup management        | Backup status, download and restore    |
| `/admin/infrastructure/logs`     | Central logs             | Search logs by service                 |
| `/admin/infrastructure/alerts`   | Alerts                   | Configure thresholds and notifications |

---

# 27. Backup and Recovery

| Route                         | Page             | Main features                               |
| ----------------------------- | ---------------- | ------------------------------------------- |
| `/admin/backups`              | Backup list      | PostgreSQL, media and configuration backups |
| `/admin/backups/create`       | Manual backup    | Trigger immediate backup                    |
| `/admin/backups/schedules`    | Backup schedules | Daily, weekly and monthly rules             |
| `/admin/backups/restore`      | Restore          | Controlled restore process                  |
| `/admin/backups/verification` | Verification     | Test backup integrity                       |
| `/admin/disaster-recovery`    | Recovery plan    | Document and execute recovery procedures    |

---

# 28. Logs and Auditing

| Route                     | Page             | Main features                              |
| ------------------------- | ---------------- | ------------------------------------------ |
| `/admin/logs/application` | Application logs | Next.js and API logs                       |
| `/admin/logs/workers`     | Worker logs      | Generation and media worker logs           |
| `/admin/logs/providers`   | Provider logs    | External API requests                      |
| `/admin/logs/payments`    | Payment logs     | Gateway callbacks and failures             |
| `/admin/logs/security`    | Security logs    | Login, rate limits and suspicious activity |
| `/admin/audit-log`        | Admin audit log  | Administrative changes                     |
| `/admin/events`           | Domain events    | Business events across the platform        |

---

# 29. Feature Flags and Releases

| Route                  | Page            | Main features                            |
| ---------------------- | --------------- | ---------------------------------------- |
| `/admin/feature-flags` | Feature flags   | Enable features by user, plan or country |
| `/admin/releases`      | Release history | Version, deployment and changelog        |
| `/admin/experiments`   | A/B experiments | Pricing, onboarding and CTA tests        |
| `/admin/beta-access`   | Beta access     | Manage early-access users                |
| `/admin/rollouts`      | Gradual rollout | Percentage-based feature deployment      |

---

# 30. Recommended Admin Navigation

```text
Dashboard
Operations
Users
Roles & Permissions
Projects
Generations
Queues & Workers
AI Providers
AI Models
Pricing & Credits
Plans & Subscriptions
Payments
Invoices
Media & Storage
Watermark Profiles
Processing Presets
Templates
Moderation
Support
Legal & Compliance
CMS & SEO
Marketing
Advertisements
API & Developers
Integrations
Analytics
Infrastructure
Backups
Logs & Audit
Settings
```

---

# MVP Admin Pages

The first launch should include these **essential 25 pages**:

| Priority | Page                  |
| -------: | --------------------- |
|        1 | Dashboard             |
|        2 | User list             |
|        3 | User details          |
|        4 | Roles and permissions |
|        5 | Provider list         |
|        6 | Provider details      |
|        7 | Model list            |
|        8 | Model details         |
|        9 | Model pricing         |
|       10 | Plans                 |
|       11 | Credit packages       |
|       12 | Credit ledger         |
|       13 | Payments              |
|       14 | Refunds               |
|       15 | Invoices              |
|       16 | Jobs                  |
|       17 | Job details           |
|       18 | Failed jobs           |
|       19 | Queue overview        |
|       20 | Worker overview       |
|       21 | Projects              |
|       22 | Media and storage     |
|       23 | Moderation queue      |
|       24 | System settings       |
|       25 | Audit logs            |

---

# Recommended Page Count by Phase

| Phase              | Admin pages |
| ------------------ | ----------: |
| MVP                |          25 |
| Initial production |       40–45 |
| Growth stage       |       55–60 |
| Full platform      |       65–75 |

The admin should be developed as a modular system so each section can be enabled only when its related product feature is available.
