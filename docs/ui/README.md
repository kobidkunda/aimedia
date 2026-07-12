# ISS UI Templates

A runnable Next.js template library containing **20 admin pages** and **10 user pages**.

Every page folder contains:

- `page.tsx` — page-specific typed configuration and runnable UI
- `reference.png` — the exact generated UI image
- `README.md` — purpose, route and module summary

## Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` to browse the included templates.

## Structure

```text
src/app/admin/<page-name>/
src/app/user/<page-name>/
src/components/template-page.tsx
public/references/
manifest.json
```
