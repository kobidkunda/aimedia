---
title: ISS UI/UX Upgrade — Visual Baseline
status: procedure
generated: 2026-07-14
purpose: Records the procedure for capturing the pre-redesign visual baseline of every ISS route. Screenshots are produced by Playwright runs against the running `applications/web` development server.
---

# Visual Baseline Procedure

The implementation plan (Phase 0) requires capturing a desktop, tablet and mobile screenshot of every current route before the redesign work begins. The captures anchor:

- Future visual-regression tests.
- Behavioural smoke tests that must continue to pass after migration.
- Documentation for any intentional design departure approved in `DESIGN.md`.

## Prerequisites

1. Corepack enabled (`corepack enable`).
2. `corepack pnpm install` completed.
3. Infrastructure running (`./infrastructure/scripts/start.sh`).
4. `corepack pnpm --filter web dev` running and reachable on `http://localhost:3000`.

## Capture script

The project will add `tests/visual/baseline.spec.ts` (Phase 10) with the following skeleton. Until that lands, follow the procedure manually using the agent-browser skill or a Playwright CLI script.

```ts
// tests/visual/baseline.spec.ts (placeholder, lands in Phase 10)
import { test } from "@playwright/test";

const routes = [
  "/",
  "/features",
  "/solutions",
  "/pricing",
  "/customers",
  "/integrations",
  "/resources",
  "/blog",
  "/about",
  "/contact",
  "/login",
  "/signup",
  "/forgot-password",
  "/dashboard",
  "/create",
  "/projects",
  "/assets",
  "/templates",
  "/brand-kits",
  "/billing",
  "/settings",
  "/help",
  "/admin",
  "/admin/users",
  "/admin/providers",
  "/admin/models",
];

for (const route of routes) {
  for (const viewport of [
    { width: 1440, height: 900, name: "desktop" },
    { width: 1024, height: 768, name: "tablet-landscape" },
    { width: 768, height: 1024, name: "tablet-portrait" },
    { width: 390, height: 844, name: "mobile" },
  ]) {
    test(`baseline ${viewport.name} ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`http://localhost:3000${route}`);
      await page.waitForLoadState("networkidle");
      await page.screenshot({
        path: `docs/ui-ux/visual-baseline/${viewport.name}-${route.replace(/\//g, "_") || "_root"}.png`,
        fullPage: true,
      });
    });
  }
}
```

## Storage

Captured PNGs land in `docs/ui-ux/visual-baseline/` with the filename pattern `{viewport}-{route}.png`. Files are excluded from git by the existing `.gitignore` pattern for generated media.

## Captured issues

Each capture run must be paired with an entry in `docs/ui-ux/visual-baseline/issues.md` describing:

- Layout overflow at the viewport.
- Unreachable buttons or links.
- Duplicate controls.
- Empty/fake data that should not exist in production.
- Dark-pattern or trust-violating copy.

## Phase 0 exit criterion

The baseline phase is complete only when every route in the table above has all four viewport screenshots committed to `docs/ui-ux/visual-baseline/` **or** a documented blocker (for example: route requires an authenticated session that is not yet available in CI).

