# Update package validation report

Package version: `2026.07.22.2`

Validated against the uploaded `aimedia-main.zip` application source.

## Package integrity

- ZIP opens and `ZipFile.testzip()` reports no corrupt entry.
- Root installer files are present: `extract_update`, `extract_update.py`, `extract_update.ps1`.
- Git patch is present at `patches/0001-kalpivo-complete-ui-update.patch`.
- Full overlay contains 512 files.
- Safe overlay contains 225 files.
- Runtime asset inventory contains 115 files.
- Template directory contains 30 TSX examples.
- UI reference directory contains 30 full-page design images.

## Static verification

```text
Kalpivo v2 verified: 115 assets, 10 frontend templates, 10 user templates and 10 admin templates.
```

Both Python installer/builder scripts compile with `py_compile`.

## Installation tests

Tested on a clean extracted copy without `.git`:

1. `./extract_update --dry-run`
2. `./extract_update`
3. Kalpivo asset/template verifier
4. `./extract_update --rollback`
5. Confirmed baseline `applications/web/package.json` restored and update-created application files removed.

Tested on a clean Git-initialized copy:

1. Patch check reported `would-apply`.
2. Apply reported `patch=applied`.
3. Full binary-safe overlay completed.
4. Rollback restored application payload files from the timestamped backup.

Extracted installer/package files remain in the root after rollback so the package can be inspected or reapplied; they may be deleted manually after a successful release.

## Runtime checks still required

The update package cannot verify production secrets, databases, Redis, MinIO, provider credentials, payment gateways or live customer data. In the configured deployment environment run:

```bash
corepack pnpm install
corepack pnpm --filter @iss/web verify:kalpivo
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

Then run Playwright visual, accessibility, authentication, tenant-isolation, billing, credits, queue and provider-routing regression tests before production rollout.
