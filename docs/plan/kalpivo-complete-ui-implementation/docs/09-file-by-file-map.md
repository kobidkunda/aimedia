# 9. File-by-File Implementation Map

## Additive preview implementation

| File | Purpose |
|---|---|
| `applications/web/src/app/design-preview/layout.tsx` | Loads preview-only global CSS and prevents indexing. |
| `applications/web/src/app/design-preview/page.tsx` | Visual index for all 30 preview routes. |
| `applications/web/src/app/design-preview/[surface]/[screen]/page.tsx` | Dynamic route that resolves the selected reference configuration. |
| `applications/web/src/app/design-preview/preview.css` | Self-contained dark Kalpivo visual system for the design previews. |
| `applications/web/src/components/kalpivo-v2/Brand.tsx` | Kalpivo preview wordmark. |
| `applications/web/src/components/kalpivo-v2/Primitives.tsx` | Metrics, panels, list rows, badges and charts. |
| `applications/web/src/components/kalpivo-v2/Shells.tsx` | Public, customer and admin preview shells. |
| `applications/web/src/components/kalpivo-v2/PublicScreen.tsx` | Data-driven public website reference implementation. |
| `applications/web/src/components/kalpivo-v2/WorkspaceScreen.tsx` | Data-driven user workspace and studio implementation. |
| `applications/web/src/components/kalpivo-v2/AdminScreen.tsx` | Data-driven admin operational implementation. |
| `applications/web/src/components/kalpivo-v2/KalpivoDesignPreview.tsx` | Surface router and not-found handling. |
| `applications/web/src/data/kalpivo-v2-preview-data.ts` | All 30 preview definitions and route metadata. |
| `applications/web/public/kalpivo-v2/` | WebP/JPG/SVG implementation assets. |
| `applications/web/scripts/verify-kalpivo-v2-assets.mjs` | Checks required assets and zero-byte files. |

## Broader branding overlay

The `code/overlay` directory also contains the earlier audited Kalpivo branding migration: metadata, brand assets, brand configuration, shell updates, public marketing copy, authentication branding and route-level visual adjustments. Apply it only after reviewing the patch and the previous implementation plan.

## Replacement order for production routes

1. Shared tokens and brand assets.
2. Shared public/customer/admin shells.
3. Public homepage and pricing.
4. Customer home/create/projects/assets.
5. Creation studios.
6. Admin overview/users/workspaces.
7. Provider/model/routing operations.
8. Jobs, commercial administration, trust and infrastructure.

## Overlay inventory

The complete overlay currently contains **237 files**. Use `qa/file-inventory.json` and `MANIFEST-SHA256.txt` for exact paths and hashes.