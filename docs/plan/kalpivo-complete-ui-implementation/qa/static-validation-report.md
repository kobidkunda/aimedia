# Static Validation Report

Validation performed against the assembled bundle:

- 30/30 new UI reference PNG files opened successfully.
- 12/12 branding reference images are present.
- 302 raster files across references, optimized assets and brand assets opened successfully.
- 52 SVG files parsed successfully as XML.
- 8 JSON files parsed successfully.
- 94 TypeScript/TSX files in the overlay and route-adapter examples passed TypeScript syntax transpilation.
- The new Kalpivo v2 preview component set passed a strict isolated typecheck using module stubs and `noUncheckedIndexedAccess`.
- `0001-kalpivo-complete-ui.patch` passed `git apply --check` against a clean copy of the uploaded repository.
- Preview installer dry-run completed.
- Preview installer and rollback were executed against a throwaway copy of the uploaded repository.
- `verify-kalpivo-v2-assets.mjs` confirmed 115 installed Kalpivo v2 asset files.
- No TTF, OTF, WOFF or WOFF2 font binaries are included.

## Not performed

A full application typecheck, Next.js build, database connection, worker execution and Playwright browser run were not performed because the uploaded archive did not contain installed dependencies or configured runtime services.

Run the commands in `docs/07-testing-release-and-rollback.md` in the real development environment before merging production route replacements.
