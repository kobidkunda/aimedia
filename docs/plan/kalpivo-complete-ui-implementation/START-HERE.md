# Kalpivo Complete UI/UX Implementation Bundle

This bundle is built against the uploaded `aimedia-codex-iss-ui-ux-upgrade` repository. It contains the 30 generated UI references, optimized production assets, a non-destructive Next.js preview overlay, the earlier Kalpivo branding overlay, route adapters, verification scripts and a phased implementation plan.

## Important scope statement

The generated UI images are **design targets**, not evidence that the current application already implements those screens. The included preview code is intentionally isolated under `/design-preview/*` so the team can compare the design system without breaking authentication, billing, provider routing, database queries or existing customer workflows.

The safest implementation order is:

1. Review `docs/01-codebase-verification.md`.
2. Open `docs/02-route-and-reference-map.md`.
3. Apply the overlay to a branch with `code/scripts/apply-overlay.sh --dry-run` first.
4. Run `/design-preview` locally and compare it with `design/reference-ui/`.
5. Follow `docs/03-detailed-implementation-plan.md` route family by route family.
6. Bind live data using `docs/05-data-binding-guide.md`.
7. Complete the checks in `docs/07-testing-release-and-rollback.md` before replacing production pages.

## Package contents

- `design/reference-ui/`: 10 frontend, 10 user workspace and 10 admin design images.
- `assets/production/`: reusable WebP/JPG/SVG product, banner and illustration assets.
- `brand-assets/`: logo, icons, color tokens and social assets from the approved Kalpivo identity.
- `code/overlay/`: additive preview implementation plus the existing brand-foundation overlay.
- `code/route-adapters/`: examples for connecting real route data to the new presentation layer.
- `code/scripts/`: apply, rollback and validation scripts.
- `docs/`: route mapping, asset paths, implementation sequence, data binding and QA.
- `qa/`: inventories and machine-readable validation results.

## Non-negotiable rules

- Do not replace API routes, Prisma models, `@iss/*` package names, queues, storage keys, cookies or invoice identifiers as part of the visual migration.
- Do not ship the sample business metrics from the mockups. Replace them with live or explicitly labeled demo data.
- Do not use the design screenshots as the final application UI. Use them only as visual references.
- Do not bundle or redistribute commercial font binaries. Use licensed Satoshi through your own font pipeline or use Inter as the fallback.
