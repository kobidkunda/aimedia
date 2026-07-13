# Lunexa — 30 Page Production UI Template

A complete Next.js + TypeScript UI template containing:

- 10 admin dashboard pages
- 10 customer dashboard pages
- 10 public marketing/frontend pages
- Shared design tokens and components
- Responsive desktop, tablet, and mobile layouts
- Generated visual references in `public/references`
- Data-driven route configuration for easy product customization

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Main architecture

- `app/` — all 30 route pages
- `components/dashboard-renderer.tsx` — shared dashboard composition
- `components/dashboard-shell.tsx` — sidebar, topbar, responsive shell
- `components/marketing-renderer.tsx` — public frontend composition
- `data/dashboard-configs.ts` — unique content and structure for 20 dashboard routes
- `data/marketing-configs.ts` — unique content for 10 public routes
- `app/globals.css` — design tokens, gradient mesh, responsive behavior, all visual styling
- `DESIGN.md` — supplied design specification
- `docs/page-map.md` — full route list

## Design rules implemented

- Indigo `#533afd` reserved for primary CTAs and selected states
- Deep navy `#0d253d` for body text and dark product surfaces
- Pastel cream/orange/lavender/indigo/ruby gradient mesh
- Thin display typography with negative letter spacing
- Tabular figures for numeric and monetary data
- Pill buttons and tags
- 8px spacing system
- 12px–16px cards and restrained shadows
- Responsive 6→3→2 metric layouts and single-column mobile dashboards

## Customization

Change product text and datasets in `data/`. Change the global visual system using the CSS variables at the top of `app/globals.css`. Every route is a real App Router page and can be connected to APIs independently.
