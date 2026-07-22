# 4. Production Asset and Path Map

## Installation destination

Copy the directory:

```text
assets/production/applications/web/public/kalpivo-v2
```

to:

```text
applications/web/public/kalpivo-v2
```

Assets are then referenced from React and CSS with URLs beginning `/kalpivo-v2/`.

## Core hero and illustration assets

| Public URL | Source | Recommended use |
|---|---|---|
| `/kalpivo-v2/media/radiant-glow-serum-landscape.webp` | Cropped from the approved Image Studio reference | Homepage, workspace home and video preview hero |
| `/kalpivo-v2/media/radiant-glow-serum-portrait.webp` | Same source, portrait fit | Image Studio, template and product cards |
| `/kalpivo-v2/media/radiant-glow-serum-square.webp` | Same source, square fit | Thumbnails, asset cards and history |
| `/kalpivo-v2/media/creative-workspace-marketing-landscape.webp` | Homepage creative-workspace crop | Public homepage and features demonstration |
| `/kalpivo-v2/media/campaign-builder-marketing-landscape.webp` | Product-ad landing crop | Product Ads public hero |
| `/kalpivo-v2/media/ecommerce-workspace-landscape.webp` | Ecommerce design crop | Ecommerce solution hero |
| `/kalpivo-v2/media/model-cubes-landscape.webp` | Models design crop | Model catalog hero |
| `/kalpivo-v2/media/creative-toolbox-landscape.webp` | Tools design crop | Tools directory hero |
| `/kalpivo-v2/media/pricing-k-cube-landscape.webp` | Pricing design crop | Pricing hero |
| `/kalpivo-v2/media/enterprise-architecture-landscape.webp` | Enterprise design crop | Enterprise architecture section |

## Product and category assets

| Public URL | Use |
|---|---|
| `/kalpivo-v2/media/summer-collection-landscape.webp` | Ecommerce and asset examples |
| `/kalpivo-v2/media/hydrating-cream-landscape.webp` | Product templates and asset cards |
| `/kalpivo-v2/media/lifestyle-portrait-square.webp` | Creator and testimonial examples |
| `/kalpivo-v2/media/sunlit-serum-landscape.webp` | Product-image variation |
| `/kalpivo-v2/media/night-repair-cream-landscape.webp` | Night campaign example |
| `/kalpivo-v2/media/case-skincare-thumb.webp` | Customer story card |
| `/kalpivo-v2/media/case-sneaker-thumb.webp` | Fashion story card |
| `/kalpivo-v2/media/case-coffee-thumb.webp` | FMCG story card |
| `/kalpivo-v2/media/case-headphones-thumb.webp` | Consumer-tech story card |

## Backgrounds and reusable illustrations

| Public URL | Format | Use |
|---|---|---|
| `/kalpivo-v2/backgrounds/spectrum-wave-dark.svg` | SVG | CTA bands, marketing footer and empty-state backdrop |
| `/kalpivo-v2/backgrounds/spectrum-mesh-dark.svg` | SVG | Hero atmosphere and authentication proof panel |
| `/kalpivo-v2/backgrounds/grid-dark.svg` | SVG pattern | Admin/editor technical backgrounds |
| `/kalpivo-v2/illustrations/spark-orb.svg` | SVG | Upgrade, success and recommended-action illustration |

## Image-format rules

- Use WebP for production UI imagery.
- Retain JPG as a fallback for export, email or systems that do not accept WebP.
- Use SVG for abstract waves, grids, icons and marks.
- Do not use the full UI reference PNGs inside production pages.
- Replace the included cropped demonstration products with legally approved final imagery before public launch.
- Add meaningful alt text when imagery conveys information; use empty alt text when it is decorative.

## Next.js example

```tsx
import Image from 'next/image';

<Image
  src="/kalpivo-v2/media/radiant-glow-serum-landscape.webp"
  alt="Radiant Glow serum on a stone pedestal with violet flowers"
  width={1600}
  height={900}
  sizes="(max-width: 768px) 100vw, 50vw"
  priority
/>
```

## CSS example

```css
.finalConversionBand {
  background:
    linear-gradient(rgba(5, 15, 42, .18), rgba(5, 15, 42, .18)),
    url('/kalpivo-v2/backgrounds/spectrum-wave-dark.svg') center / cover no-repeat;
}
```
