# Code Package

## Overlay

`overlay/` is rooted at the existing repository root. Copying it over the repository places every file at its intended path.

The safest installer mode is `preview`, which adds:

- `/design-preview/*` pages.
- `components/kalpivo-v2/*`.
- `kalpivo-v2-preview-data.ts`.
- `/public/kalpivo-v2/*` assets.
- An asset verification script.

The `full` mode also applies the broader Kalpivo branding overlay from the earlier audited package. Review the resulting diff before committing.

## Route adapters

`route-adapters/` demonstrates how to preserve existing data loaders while replacing presentation. These are examples and are not installed by the preview mode.

## Patch

`patches/0001-kalpivo-complete-ui.patch` contains text changes/additions from the complete overlay. Binary assets must still be copied from the overlay or production assets directory.
