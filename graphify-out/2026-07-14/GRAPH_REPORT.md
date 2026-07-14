# Graph Report - .  (2026-07-13)

## Corpus Check
- Large corpus: 415 files · ~744,487 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 1977 nodes · 2819 edges · 190 communities (137 shown, 53 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Web & Background Jobs
- Web API Assets & Billing Routes
- Generic REST Integration Adapter
- OpenCode System & Firecrawl API
- Database Migrations & Prisma Schema
- Web Admin APIs & Liveops Jobs
- Public Web App Pages
- Admin Documentation Pages
- Web UI Documentation Pages
- Dashboard Configuration & Analytics Pages
- Web Admin Client Components
- Workspace Development Tooling
- Web Compiler & TSConfig Rules
- Doc Site TSConfig Rules
- AI Generation Worker Dependencies
- Worker Media Package
- Webui Data Types
- Webui Package
- Opencode 9cloud Npm
- Ui Package
- Auth Permissions
- Worker System Package
- Worker Media
- Web Components Ui
- Auth Package
- Media
- Ui
- Tests Unit Auth Test
- Ai Gateway Package
- Db Prisma Migrations 20260712210000
- Web Lib Route Data
- Billing Package
- Web Admin Admin Live
- Package Scripts
- Tests Unit Authorization Test
- Ui Tsconfig
- Mock Openai Package
- Web Admin Admin Page
- Web Lib Page Auth
- Zod
- Tsconfig Base
- Web Admin Layout
- Auth Resource Authorization
- Credits Package
- Db Prisma Migrations 20260712104100
- Providers Package
- Webui Components Brand
- Ref Build
- Tests Integration Stage3 Role
- Web Components Brand
- Billing Tsconfig
- Config Tsconfig
- Db Tsconfig
- Media Tsconfig
- Observability Tsconfig
- Providers Tsconfig
- Queue Tsconfig
- Security Tsconfig
- Shared Tsconfig
- Storage Package
- Storage
- Storage Tsconfig
- Ui Utils Cx Cx
- Tests Unit Worker Authorization
- Iss Credits
- Web Data Types
- Ai Gateway Tsconfig
- Auth Tsconfig
- Contracts Tsconfig
- Credits Tsconfig
- Invoices Tsconfig
- Queue
- Package
- Config Package
- Contracts Package
- Db Package
- Db Prisma Migrations 20260712123009
- Db
- Invoices Package
- Media Package
- Observability Package
- Queue Package
- Security Package
- Shared Package
- Ref React Dom
- Ui Components Input
- Worker Generation Tsconfig
- Worker Media Tsconfig
- Worker System Tsconfig
- Tests Unit Config Test
- Db Prisma Migrations 20260712213000
- Invoices
- Tests Unit Security Test
- Mock Openai
- Mock Openai Tsconfig
- Web Dashboard Projects Page
- Web Middleware
- Db Prisma Migrations 20260712230000
- Ui Components Toast
- Tests Api Routes Test
- Web Package Scripts
- Web Admin Admin Providers
- Web Dashboard Help Page
- Infrastructure Scripts Common
- Db Prisma Migrations 20260712221000
- Web Package
- Web Admin Admin Models
- Contracts
- Db Prisma Migrations 20260712122557
- Web Dashboard Brand Kits
- Db Prisma Migrations 20260712222000
- Db Prisma Migrations 20260712223000
- Db Prisma Migrations 20260712233000
- Observability
- Ui Components Table
- Ui Components Tabs
- Prettierrc
- Webui Layout
- Infrastructure Scripts Bootstrap
- Infrastructure Scripts Health
- Infrastructure Scripts Run Dev
- Shared
- Tests Integration Infrastructure Compose
- Tests Unit Stage1 Governance
- Tests Unit Web Routes
- Web Next Env D
- Web Package Json Iss
- Web Package Json Iss
- Web Package Json Iss
- Web Package Json Iss
- Web Package Json Iss
- Iss Invoices
- Web Package Json Iss
- Web Package Json Iss
- Web Package Json Iss
- Iss Storage
- Iss Ui
- Web Package Json Lucide
- Web Package Json Next
- Web Package Json React
- Web Package Json React
- Aws Sdk Client S3
- Bullmq
- Webui Next Env D
- Infrastructure Config Postgres Init
- Infrastructure Scripts Backup Minio
- Infrastructure Scripts Backup Postgres
- Infrastructure Scripts Disaster Drill
- Infrastructure Scripts Generate Env
- Infrastructure Scripts Logs
- Infrastructure Scripts Reset Development
- Infrastructure Scripts Restart
- Infrastructure Scripts Restore Minio
- Infrastructure Scripts Restore Postgres
- Infrastructure Scripts Run With
- Infrastructure Scripts Start
- Infrastructure Scripts Status
- Infrastructure Scripts Stop
- Infrastructure Scripts Sync Postgres
- Nanoid
- Package Json Better Auth
- Pino
- Package Json Prisma Client
- Db Prisma Migrations 20260712215500
- Scripts Check No Compose
- Tests Setup Env
- Tests Unit Billing Test
- Web Data Dashboard Configs

## God Nodes (most connected - your core abstractions)
1. `.next/**` - 45 edges
2. `react` - 36 edges
3. `cx()` - 32 edges
4. `resolveApiUser()` - 29 edges
5. `resolveAdminUser()` - 25 edges
6. `requirePageUser()` - 24 edges
7. `DashboardRenderer()` - 21 edges
8. `PageHeader()` - 20 edges
9. `requireAdminPageUser()` - 20 edges
10. `"User"` - 19 edges

## Surprising Connections (you probably didn't know these)
- `accessibleWorkspaceIds()` --indirect_call--> `workspaceId()`  [INFERRED]
  applications/web/src/lib/api-auth.ts → packages/billing/src/payment-webhooks.ts
- `authorizeProjectAssets()` --calls--> `authorizeProject()`  [EXTRACTED]
  applications/web/src/app/api/assets/route.ts → packages/auth/src/resource-authorization.ts
- `POST()` --calls--> `verifyAndNormalizePaymentWebhook()`  [EXTRACTED]
  applications/web/src/app/api/billing/payments/route.ts → packages/billing/src/payment-webhooks.ts
- `POST()` --calls--> `signQueueAuthorizationContext()`  [EXTRACTED]
  applications/web/src/app/api/jobs/route.ts → packages/auth/src/queue-authorization.ts
- `resolveIdentity()` --calls--> `getSessionUser()`  [EXTRACTED]
  applications/web/src/lib/api-auth.ts → packages/auth/src/index.ts

## Import Cycles
- None detected.

## Communities (190 total, 53 thin omitted)

### Community 0 - "Web & Background Jobs"
Cohesion: 0.06
Nodes (47): POST(), env, env, grantRecurringCredits(), recoverPendingWork(), settlePaymentEvent(), checkSpend(), GenerateRequest (+39 more)

### Community 1 - "Web API Assets & Billing Routes"
Cohesion: 0.09
Nodes (48): ALLOWED_KINDS, ALLOWED_MIME_PREFIXES, authorizeProjectAssets(), GET(), parseBytes(), POST(), requiredString(), serializeAsset() (+40 more)

### Community 2 - "Generic REST Integration Adapter"
Cohesion: 0.09
Nodes (27): authHeader(), fetchWithRetry(), GenericRestAdapter, getPath(), resolveTemplate(), withTimeout(), authHeader(), buildChatPayload() (+19 more)

### Community 3 - "OpenCode System & Firecrawl API"
Cohesion: 0.04
Nodes (48): compaction, auto, preserve_recent_tokens, prune, reserved, tail_turns, FIRECRAWL_API_URL, command (+40 more)

### Community 4 - "Database Migrations & Prisma Schema"
Cohesion: 0.09
Nodes (43): "AbuseReport", "Affiliate", "AnalyticsEvent", "Announcement", "ApiKey", "Asset", "AssetTag", "AssetVersion" (+35 more)

### Community 5 - "Web Admin APIs & Liveops Jobs"
Cohesion: 0.12
Nodes (34): ALLOWED_REASONS, GET(), POST(), requiredInt(), requiredString(), GET(), PUT(), requiredString() (+26 more)

### Community 6 - "Public Web App Pages"
Cohesion: 0.10
Nodes (13): metadata, metadata, metadata, metadata, metadata, metadata, metadata, metadata (+5 more)

### Community 7 - "Admin Documentation Pages"
Cohesion: 0.08
Nodes (15): metadata, metadata, metadata, metadata, metadata, metadata, metadata, metadata (+7 more)

### Community 8 - "Web UI Documentation Pages"
Cohesion: 0.10
Nodes (12): metadata, metadata, metadata, metadata, metadata, metadata, metadata, metadata (+4 more)

### Community 9 - "Dashboard Configuration & Analytics Pages"
Cohesion: 0.08
Nodes (13): nextConfig, metadata, metadata, metadata, metadata, metadata, metadata, metadata (+5 more)

### Community 10 - "Web Admin Client Components"
Cohesion: 0.06
Nodes (13): JobRow, LiveOpsClientProps, ModerationCaseListItem, ModerationClientProps, UserListItem, UsersClientProps, CreateStudioClientProps, Job (+5 more)

### Community 11 - "Workspace Development Tooling"
Cohesion: 0.06
Nodes (31): dependency-cruiser, ngrok, devDependencies, dependency-cruiser, next, ngrok, prettier, prisma (+23 more)

### Community 12 - "Web Compiler & TSConfig Rules"
Cohesion: 0.07
Nodes (28): compilerOptions, allowJs, baseUrl, exactOptionalPropertyTypes, incremental, isolatedModules, jsx, lib (+20 more)

### Community 13 - "Doc Site TSConfig Rules"
Cohesion: 0.07
Nodes (28): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+20 more)

### Community 14 - "AI Generation Worker Dependencies"
Cohesion: 0.07
Nodes (26): dependencies, @iss/ai-gateway, @iss/auth, @iss/billing, @iss/config, @iss/db, @iss/observability, @iss/queue (+18 more)

### Community 15 - "Worker Media Package"
Cohesion: 0.07
Nodes (26): dependencies, @iss/auth, @iss/billing, @iss/config, @iss/db, @iss/media, @iss/observability, @iss/queue (+18 more)

### Community 16 - "Webui Data Types"
Cohesion: 0.11
Nodes (14): toneHex, ActivityList(), Badge(), Checklist(), FilterBar(), MetricCard(), MiniMenu(), Panel() (+6 more)

### Community 17 - "Webui Package"
Cohesion: 0.07
Nodes (26): dependencies, lucide-react, next, react, react-dom, devDependencies, @types/node, @types/react (+18 more)

### Community 18 - "Opencode 9cloud Npm"
Cohesion: 0.09
Nodes (27): models, npm, options, limit, name, reasoning, temperature, tool_call (+19 more)

### Community 19 - "Ui Package"
Cohesion: 0.08
Nodes (26): devDependencies, @types/react, @types/react-dom, typescript, exports, ./styles, ./tokens, import (+18 more)

### Community 20 - "Auth Permissions"
Cohesion: 0.12
Nodes (13): PUT(), AuthorizationCache, createRedisAuthorizationCache(), RedisCommands, cache, PermissionAdministrationError, redis, replaceRolePermissions() (+5 more)

### Community 21 - "Worker System Package"
Cohesion: 0.08
Nodes (24): dependencies, @iss/auth, @iss/billing, @iss/config, @iss/db, @iss/observability, @iss/queue, @prisma/client (+16 more)

### Community 22 - "Worker Media"
Cohesion: 0.16
Nodes (17): env, MediaInput, assertContext(), canonical(), QueueAuthorizationContext, SignedQueueAuthorizationContext, signQueueAuthorizationContext(), validateSecret() (+9 more)

### Community 23 - "Web Components Ui"
Cohesion: 0.13
Nodes (9): toneHex, ActivityList(), Badge(), Button(), Checklist(), FilterBar(), MetricCard(), MiniMenu() (+1 more)

### Community 24 - "Auth Package"
Cohesion: 0.09
Nodes (21): default, dependencies, better-auth, ioredis, @iss/db, exports, import, default (+13 more)

### Community 25 - "Media"
Cohesion: 0.10
Nodes (8): ExportPresetName, exportToPreset(), joinVideos(), MediaProbe, PRESETS, resizeVideo(), tempDir(), withTempDir()

### Community 26 - "Ui"
Cohesion: 0.16
Nodes (17): Badge(), BadgeProps, BadgeTone, StatusPill(), Button(), ButtonProps, ButtonSize, ButtonVariant (+9 more)

### Community 27 - "Tests Unit Auth Test"
Cohesion: 0.17
Nodes (16): { GET, POST }, Actor, ActorRole, auth, AuthError, getSession(), getSessionUser(), getWorkspaceMember() (+8 more)

### Community 28 - "Ai Gateway Package"
Cohesion: 0.10
Nodes (19): dependencies, @iss/billing, @iss/db, @iss/observability, @iss/providers, @iss/shared, @iss/billing, @iss/db (+11 more)

### Community 29 - "Db Prisma Migrations 20260712210000"
Cohesion: 0.15
Nodes (19): "Asset", "Character", "CreditLedger", "CreditReservation", "Folder", "Invoice", "JobAttempt", "ModelCapability" (+11 more)

### Community 30 - "Web Lib Route Data"
Cohesion: 0.14
Nodes (16): AssetsPage(), columns, BillingPage(), invoiceColumns, InvoiceRow, ledgerColumns, LedgerRow, formatBytes() (+8 more)

### Community 31 - "Billing Package"
Cohesion: 0.11
Nodes (17): default, dependencies, @iss/db, exports, import, default, types, @iss/db (+9 more)

### Community 32 - "Web Admin Admin Live"
Cohesion: 0.16
Nodes (11): AdminAuditLogPage(), AuditLogRow, columns, AdminLivePage(), AdminModelsPage(), AdminModerationPage(), AdminPricingPage(), columns (+3 more)

### Community 33 - "Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, boundaries, build, db:generate, db:migrate, db:seed, db:studio, dev:web (+9 more)

### Community 34 - "Tests Unit Authorization Test"
Cohesion: 0.16
Nodes (7): authorizationRedis, AuthorizationStore, createWorkspaceAuthorizer(), MembershipGrant, prismaAuthorizationStore, WorkspaceAuthorizationError, grant

### Community 35 - "Ui Tsconfig"
Cohesion: 0.12
Nodes (15): compilerOptions, jsx, module, moduleResolution, noEmit, outDir, paths, rootDir (+7 more)

### Community 36 - "Mock Openai Package"
Cohesion: 0.13
Nodes (14): dependencies, tsx, typescript, tsx, typescript, main, name, private (+6 more)

### Community 37 - "Web Admin Admin Page"
Cohesion: 0.22
Nodes (5): AdminDashboardPage(), DashboardPage(), PageHeader(), StateGrid(), getDashboardData()

### Community 38 - "Web Lib Page Auth"
Cohesion: 0.25
Nodes (9): GET(), BrandKitsPage(), CreatePage(), SettingsPage(), ToolsPage(), currentPathHint(), getPageUser(), PageUser (+1 more)

### Community 39 - "Zod"
Cohesion: 0.13
Nodes (15): @aws-sdk/s3-request-presigner, @better-auth/cli, execa, dependencies, @aws-sdk/s3-request-presigner, @better-auth/cli, execa, ioredis (+7 more)

### Community 40 - "Tsconfig Base"
Cohesion: 0.13
Nodes (14): compilerOptions, baseUrl, declaration, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, module, moduleResolution (+6 more)

### Community 41 - "Web Admin Layout"
Cohesion: 0.20
Nodes (10): AdminLayout(), DashboardLayout(), adminNav, AdminShell(), NavItem, secondaryNav, userNav, WorkspaceShell() (+2 more)

### Community 42 - "Auth Resource Authorization"
Cohesion: 0.24
Nodes (11): AssetCapability, authorizeAsset(), authorizeJob(), authorizeProject(), notFound(), ProjectCapability, requireProjectAccess(), ResourceNotFoundError (+3 more)

### Community 43 - "Credits Package"
Cohesion: 0.14
Nodes (13): dependencies, @iss/billing, @iss/db, @iss/billing, @iss/db, main, name, private (+5 more)

### Community 44 - "Db Prisma Migrations 20260712104100"
Cohesion: 0.24
Nodes (13): "AbuseEvent", "Asset", "AuditLog", "CreditLedger", "Invoice", "Job", "Membership", "Project" (+5 more)

### Community 45 - "Providers Package"
Cohesion: 0.14
Nodes (13): dependencies, @iss/security, @iss/shared, @iss/security, @iss/shared, main, name, private (+5 more)

### Community 46 - "Webui Components Brand"
Cohesion: 0.22
Nodes (9): Brand(), adminNav, DashboardShell(), userNav, iconMap, IconName, MarketingShell(), nav (+1 more)

### Community 47 - "Ref Build"
Cohesion: 0.17
Nodes (12): ^build, dependsOn, outputs, dist/**, outputs, $schema, tasks, build (+4 more)

### Community 48 - "Tests Integration Stage3 Role"
Cohesion: 0.21
Nodes (10): createMigrationFixture(), databaseUrl(), destroyFixture(), firstFour, insertLegacyRolePair(), insertLegacyRoles(), localEnv, migrationsRoot (+2 more)

### Community 49 - "Web Components Brand"
Cohesion: 0.23
Nodes (8): Brand(), adminNav, DashboardShell(), userNav, iconMap, IconName, MarketingShell(), nav

### Community 50 - "Billing Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 51 - "Config Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 52 - "Db Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 53 - "Media Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 54 - "Observability Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 55 - "Providers Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 56 - "Queue Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 57 - "Security Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 58 - "Shared Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 59 - "Storage Package"
Cohesion: 0.17
Nodes (11): dependencies, @iss/config, @iss/config, main, name, private, scripts, build (+3 more)

### Community 60 - "Storage"
Cohesion: 0.35
Nodes (9): bucketFor(), BucketName, deleteObject(), getObject(), objectExists(), putObject(), s3(), signedDownloadUrl() (+1 more)

### Community 61 - "Storage Tsconfig"
Cohesion: 0.17
Nodes (11): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+3 more)

### Community 62 - "Ui Utils Cx Cx"
Cohesion: 0.24
Nodes (10): Card(), CardProps, CardSection(), CardSectionProps, Progress(), ProgressProps, Skeleton(), SkeletonVariant (+2 more)

### Community 63 - "Tests Unit Worker Authorization"
Cohesion: 0.17
Nodes (9): ai, authorization, authorizeAndClaimQueuedJob, authorizeJob, billing, generate, media, prismaMock (+1 more)

### Community 64 - "Iss Credits"
Cohesion: 0.18
Nodes (11): dependencies, @iss/contracts, @iss/credits, @iss/media, @iss/providers, @iss/queue, @iss/media, @iss/providers (+3 more)

### Community 65 - "Web Data Types"
Cohesion: 0.27
Nodes (9): adminConfigsRaw, commonColumns, customers, userConfigs, DashboardConfig, Metric, TableColumn, TableRow (+1 more)

### Community 66 - "Ai Gateway Tsconfig"
Cohesion: 0.18
Nodes (10): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+2 more)

### Community 67 - "Auth Tsconfig"
Cohesion: 0.18
Nodes (10): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+2 more)

### Community 68 - "Contracts Tsconfig"
Cohesion: 0.18
Nodes (10): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+2 more)

### Community 69 - "Credits Tsconfig"
Cohesion: 0.18
Nodes (10): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+2 more)

### Community 70 - "Invoices Tsconfig"
Cohesion: 0.18
Nodes (10): compilerOptions, outDir, paths, rootDir, exclude, extends, include, dist (+2 more)

### Community 71 - "Queue"
Cohesion: 0.24
Nodes (10): addJob(), GenerationJobData, getQueue(), getRedisConnection(), JobDataMap, makeWorker(), MediaJobData, QueueName (+2 more)

### Community 72 - "Package"
Cohesion: 0.22
Nodes (8): engines, node, name, packageManager, private, workspaces, applications/*, packages/*

### Community 73 - "Config Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 74 - "Contracts Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 75 - "Db Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 76 - "Db Prisma Migrations 20260712123009"
Cohesion: 0.36
Nodes (8): "ConsentRecord", "Project", "RolePermission", "SecurityPermission", "SecurityRole", "Workspace", "WorkspaceInvitation", "WorkspaceMember"

### Community 77 - "Db"
Cohesion: 0.28
Nodes (5): plans, seedDatabase(), workspaceRolePermissions, prisma, suffix

### Community 78 - "Invoices Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 79 - "Media Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 80 - "Observability Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 81 - "Queue Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 82 - "Security Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 83 - "Shared Package"
Cohesion: 0.22
Nodes (8): main, name, private, scripts, build, lint, typecheck, type

### Community 84 - "Ref React Dom"
Cohesion: 0.25
Nodes (6): Dialog(), DialogProps, Drawer(), DrawerProps, types, react-dom

### Community 85 - "Ui Components Input"
Cohesion: 0.22
Nodes (8): Field(), FieldProps, Input(), InputProps, Select(), SelectProps, Textarea(), TextareaProps

### Community 86 - "Worker Generation Tsconfig"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, extends, include, src/**/*.ts, src/**/*.tsx, ../../tsconfig.base.json

### Community 87 - "Worker Media Tsconfig"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, extends, include, src/**/*.ts, src/**/*.tsx, ../../tsconfig.base.json

### Community 88 - "Worker System Tsconfig"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, extends, include, src/**/*.ts, src/**/*.tsx, ../../tsconfig.base.json

### Community 89 - "Tests Unit Config Test"
Cohesion: 0.32
Nodes (5): AppEnvironment, Env, EnvSchema, loadEnv(), PaymentGateway

### Community 90 - "Db Prisma Migrations 20260712213000"
Cohesion: 0.25
Nodes (7): "CreditGrant", "CreditLedger_immutable", "CreditNote", "JobAttempt", "ModelPricingRule", "Subscription", "WorkspaceInvitation"

### Community 91 - "Invoices"
Cohesion: 0.29
Nodes (4): formatMinor(), InvoiceLine, InvoiceMeta, renderInvoicePdf()

### Community 92 - "Tests Unit Security Test"
Cohesion: 0.39
Nodes (5): decryptSecret(), encryptSecret(), moderatePrompt(), prohibitedPromptPatterns, safeFilename()

### Community 93 - "Mock Openai"
Cohesion: 0.29
Nodes (5): __dirname, __filename, PORT, server, STATIC_DIR

### Community 94 - "Mock Openai Tsconfig"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, extends, include, src/**/*.ts, ../../tsconfig.base.json

### Community 95 - "Web Dashboard Projects Page"
Cohesion: 0.38
Nodes (5): ProjectsPage(), ProjectRow, ProjectsClient(), ProjectsClientProps, getProjectsForUser()

### Community 96 - "Web Middleware"
Cohesion: 0.38
Nodes (6): config, hasSessionCookie(), isProtected(), middleware(), protectedPrefixes, publicAuthPages

### Community 97 - "Db Prisma Migrations 20260712230000"
Cohesion: 0.29
Nodes (6): "CreditLedger", "Invoice", "Payment", "PaymentWebhookEvent", "QueueAuthorizationNonce", "QueueOutbox"

### Community 98 - "Ui Components Toast"
Cohesion: 0.29
Nodes (6): ToastContext, ToastContextValue, ToastItem, ToastProvider(), ToastTone, useToast()

### Community 99 - "Tests Api Routes Test"
Cohesion: 0.29
Nodes (5): authzMock, billingMock, prismaMock, providersMock, queueMock

### Community 100 - "Web Package Scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, typecheck

### Community 101 - "Web Admin Admin Providers"
Cohesion: 0.40
Nodes (4): AdminProvidersPage(), ProviderListItem, ProvidersClient(), ProvidersClientProps

### Community 102 - "Web Dashboard Help Page"
Cohesion: 0.40
Nodes (4): HelpClient(), HelpClientProps, TicketRow, HelpPage()

### Community 103 - "Infrastructure Scripts Common"
Cohesion: 0.40
Nodes (3): load_env(), require_env(), _common.sh script

### Community 104 - "Db Prisma Migrations 20260712221000"
Cohesion: 0.40
Nodes (5): "CreditGrant", "Invoice", "Job", "Refund_payment_invariant", validate_refund_against_payment()

### Community 105 - "Web Package"
Cohesion: 0.40
Nodes (4): main, name, private, type

### Community 106 - "Web Admin Admin Models"
Cohesion: 0.40
Nodes (3): ModelListItem, ModelsClientProps, ProviderOption

### Community 107 - "Contracts"
Cohesion: 0.40
Nodes (4): ApiError, ApiErrorCode, GenerationJobPayload, IdempotencyKey

### Community 108 - "Db Prisma Migrations 20260712122557"
Cohesion: 0.60
Nodes (4): "Account", "Session", "User", "Verification"

### Community 110 - "Db Prisma Migrations 20260712222000"
Cohesion: 0.50
Nodes (3): "CreditGrant", "CreditNote", "Invoice"

### Community 111 - "Db Prisma Migrations 20260712223000"
Cohesion: 0.50
Nodes (3): "SecurityPermission", "SecurityRole", "WorkspaceMember"

### Community 112 - "Db Prisma Migrations 20260712233000"
Cohesion: 0.67
Nodes (3): "PaymentWebhookEvent", "QueueOutbox", "QueueTransportEvent"

### Community 114 - "Ui Components Table"
Cohesion: 0.50
Nodes (3): Column, Table(), TableProps

### Community 115 - "Ui Components Tabs"
Cohesion: 0.50
Nodes (3): TabItem, Tabs(), TabsProps

### Community 116 - "Prettierrc"
Cohesion: 0.50
Nodes (3): printWidth, singleQuote, trailingComma

## Knowledge Gaps
- **832 isolated node(s):** `singleQuote`, `trailingComma`, `printWidth`, `name`, `private` (+827 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Web Admin Client Components` to `Ui Components Toast`, `Web Admin Admin Providers`, `Web Dashboard Help Page`, `Web Admin Admin Page`, `Web Admin Layout`, `Web Admin Admin Models`, `Web Dashboard Brand Kits`, `Webui Components Brand`, `Webui Data Types`, `Web Components Brand`, `Ui Components Table`, `Ui Components Tabs`, `Ref React Dom`, `Ui Components Input`, `Web Components Ui`, `Ui`, `Ui Utils Cx Cx`, `Web Dashboard Projects Page`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Why does `.next/**` connect `Dashboard Configuration & Analytics Pages` to `Public Web App Pages`, `Admin Documentation Pages`, `Web UI Documentation Pages`, `Web Admin Client Components`, `Ref Build`, `Webui Layout`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Why does `outputs` connect `Ref Build` to `Dashboard Configuration & Analytics Pages`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **What connects `singleQuote`, `trailingComma`, `printWidth` to the rest of the system?**
  _832 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Web & Background Jobs` be split into smaller, more focused modules?**
  _Cohesion score 0.05764145954521417 - nodes in this community are weakly interconnected._
- **Should `Web API Assets & Billing Routes` be split into smaller, more focused modules?**
  _Cohesion score 0.0853302162478083 - nodes in this community are weakly interconnected._
- **Should `Generic REST Integration Adapter` be split into smaller, more focused modules?**
  _Cohesion score 0.09350649350649351 - nodes in this community are weakly interconnected._