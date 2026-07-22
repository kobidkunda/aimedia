# Route Adapter Examples

These examples show how to connect the visual layer to the repository's existing loaders. They are not copied by the default `preview` install mode.

Use them after the corresponding preview screen is approved. Keep server queries in route files and pass serializable view models to client/presentational components.

## Files

- `public-home-page.tsx.example`: replaces the homepage presentation with the approved public configuration.
- `customer-dashboard-page.tsx.example`: preserves `requirePageUser` and `getDashboardData`.
- `CustomerDashboardV2.tsx.example`: binds `DashboardData` without inventing missing metrics.
- `admin-overview-page.tsx.example`: retains real Prisma queries and labels unsupported metrics as unavailable rather than fabricating them.

## Integration rule

Do not import `kalpivo-v2-preview-data.ts` in production route code. That file contains demo values for isolated design previews. Production adapters must accept live data through props.
