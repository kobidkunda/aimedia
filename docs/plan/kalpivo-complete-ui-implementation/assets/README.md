# Production Asset Pack

The `production/applications/web/public/kalpivo-v2` directory mirrors the destination path inside the existing Next.js application.

## Source and limitations

The photographic demonstration assets were cropped from the approved generated UI reference images in this bundle. Their source screenshot and crop rectangle are recorded in `source-lineage.json`, and the reproducible build script is `code/scripts/build-production-assets.py`.

These images are suitable for implementation previews and internal staging. Before a public commercial release, replace them with product photography and customer material that your organization has approved and licensed.

## Formats

- WebP: primary web format.
- JPG: fallback and export-friendly version.
- PNG with `-source` suffix: unresized source crop for traceability.
- SVG: reusable abstract Kalpivo backgrounds and illustrations.

No font binaries are included.
