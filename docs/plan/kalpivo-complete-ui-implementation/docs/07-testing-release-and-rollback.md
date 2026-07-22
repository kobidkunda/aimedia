# 7. Testing, Release and Rollback

## Static validation

Run from the repository root after applying the overlay:

```bash
node applications/web/scripts/verify-kalpivo-v2-assets.mjs
node applications/web/scripts/audit-legacy-brand.mjs
node applications/web/scripts/audit-hardcoded-colors.mjs
pnpm typecheck
pnpm lint
pnpm test
pnpm --filter @iss/web build
```

## Preview validation

Open `/design-preview` and check all 30 screens.

For each screen verify:

- No missing image.
- Correct shell and active navigation.
- No horizontal overflow at 390 px.
- Text remains readable at 200% zoom.
- Keyboard focus is visible.
- Buttons have at least a 44 px touch target on mobile.
- Reduced motion does not impair operation.

## Production route validation

### Public

- Metadata and canonical URL.
- Navigation.
- CTA event tracking.
- Pricing accuracy.
- Form submission.
- Largest Contentful Paint and layout shift.

### Customer

- Authentication redirect.
- Workspace switch.
- Credit balance.
- Job tray.
- Generation submission and cancellation.
- Asset upload and download.
- Project state preservation.

### Admin

- Permission checks.
- Environment indicator.
- Server pagination.
- Sensitive-action confirmation and audit event.
- Provider/model mutations.
- Financial totals and timezone.

## Visual regression

Create Playwright snapshots at:

- 1440×1000 desktop.
- 1024×900 tablet/compact desktop.
- 390×844 mobile for public and customer pages.

Use stable fixtures. Do not snapshot pages with uncontrolled current timestamps or random values.

## Rollout

1. Internal preview routes.
2. Staff-only shell flag.
3. Admin beta.
4. Customer workspace beta.
5. Public homepage and pricing.
6. Remaining public routes.
7. Remove preview/demo assets from the production bundle only after final implementation assets exist.

## Rollback

The apply script makes a timestamped backup before copying. To roll back:

```bash
bash code/scripts/rollback-overlay.sh /path/to/repository /path/to/backup
```

Database migrations are deliberately not included in this visual bundle. If future UI work requires schema changes, ship those in a separate migration with its own rollback and data-backfill plan.
