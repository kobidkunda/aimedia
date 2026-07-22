# 5. Data Binding Guide

## Principle

The UI references include illustrative values. Production pages must bind to existing server data, derived values with documented formulas, or explicitly labeled demo data. The presentation components should not perform database queries.

## Customer dashboard

Existing loader: `getDashboardData(user.id)`.

| UI field | Source |
|---|---|
| Active jobs | `data.activeJobCount` |
| Project count | `data.projectCount` |
| Asset count | `data.assetCount` |
| Credit trend | `data.creditSeries` |
| Recent projects | `data.recentProjects` |
| Recent jobs | `data.recentJobs` |
| Available/reserved credits | `getShellData` or billing credit balance |
| Brand-kit completeness | `getBrandKitForUser` only if persistence is considered reliable |
| Performance metrics | Do not show until sourced from `AnalyticsData` or campaign analytics |

## Projects

Existing loader: `getProjectsForUser`.

Do not invent:

- Status.
- Collaborator count.
- Completion percentage.
- Thumbnail.
- Export count.

Add these only after extending the loader with real project, job, asset and export information.

## Assets

Existing loader: asset APIs and `AssetListItem`.

Recommended presentation model:

```ts
type AssetCardView = {
  id: string;
  kind: string;
  mimeType: string;
  bytes: number;
  createdAt: Date;
  projectName: string;
  thumbnailUrl?: string;
  prompt?: string;
  model?: string;
  favorite?: boolean;
};
```

Fields with `?` must remain absent rather than filled with mock values.

## Analytics

Existing `AnalyticsData` supports:

- `creditsUsed`
- `generations`
- `avgTurnaroundSeconds`
- `failureRate`
- `creditSeries`

The reference design additionally shows channels, engagement and conversions. These require a real analytics/event pipeline and should remain feature-flagged.

## Billing

Existing `BillingData` provides:

- Available, reserved and forecast credits.
- Current plan and renewal date.
- Credit ledger.
- Invoices.

Plan comparisons must come from the billing package or plan table. Never maintain a second plan list in the page.

## Admin overview

The current admin page already queries payments, active jobs, providers and grouped jobs. Add new queries carefully:

- New users: `user.count` in the selected period.
- Active users: requires a defined activity event or `lastActiveAt` field.
- Provider cost: derive from settled provider usage records, not customer credits.
- Gross margin: `(recognized revenue - provider cost - processing cost) / recognized revenue`.
- Storage: derive from object metadata or storage accounting.
- Incidents: query incident records.

Document every formula in the UI tooltip and use one reporting timezone.

## Providers and models

Use existing `ProvidersClient`, `ModelsClient` and API routes. The redesign should wrap these contracts rather than reproducing mutations in new client code.

## Routing

Use `AdminRouteRow` and existing routing persistence. A simulation must be read-only and must not submit a provider request unless explicitly designed and billed as a test generation.

## Jobs and queues

Use the existing admin loaders. Distinguish:

- Job status from queue state.
- Reserved credits from settled credits.
- Provider failure from validation failure.
- Retry eligibility from actual retry count.

## Demo values

All values in `kalpivo-v2-preview-data.ts` are demo-only. They are isolated under `/design-preview` and must never be imported by production route files.
