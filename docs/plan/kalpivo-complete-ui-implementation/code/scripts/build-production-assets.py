#!/usr/bin/env python3
"""Rebuild Kalpivo preview assets from the generated UI reference PNGs.

Run from the package root:
  python3 code/scripts/build-production-assets.py

Requires Pillow. The output is intended for implementation previews. Replace
cropped demo products with approved production photography before public launch.
"""
from __future__ import annotations
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter
import json

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "assets/production/applications/web/public/kalpivo-v2"
MEDIA = DEST / "media"
BACKGROUNDS = DEST / "backgrounds"
ILLUSTRATIONS = DEST / "illustrations"
for directory in (MEDIA, BACKGROUNDS, ILLUSTRATIONS):
    directory.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "homepage": ROOT / "design/reference-ui/frontend/01-homepage.png",
    "product_ads": ROOT / "design/reference-ui/frontend/03-product-ads.png",
    "models": ROOT / "design/reference-ui/frontend/04-models.png",
    "tools": ROOT / "design/reference-ui/frontend/06-tools.png",
    "pricing": ROOT / "design/reference-ui/frontend/07-pricing.png",
    "ecommerce": ROOT / "design/reference-ui/frontend/08-ecommerce-solution.png",
    "customers": ROOT / "design/reference-ui/frontend/09-customers-case-studies.png",
    "enterprise": ROOT / "design/reference-ui/frontend/10-enterprise.png",
    "assets": ROOT / "design/reference-ui/user-dashboard/04-assets.png",
    "image_studio": ROOT / "design/reference-ui/user-dashboard/05-image-studio.png",
    "product_ad_dashboard": ROOT / "design/reference-ui/user-dashboard/07-product-ad-builder.png",
}


SPECTRUM_WAVE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 500" role="img" aria-labelledby="title desc"><title id="title">Kalpivo spectrum wave</title><desc id="desc">Abstract blue, violet, magenta and orange light waves on deep navy.</desc><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#2D7FF9"/><stop offset=".24" stop-color="#7B4DFF"/><stop offset=".48" stop-color="#FF2D8E"/><stop offset=".7" stop-color="#FF6A5C"/><stop offset=".88" stop-color="#FF9D2E"/><stop offset="1" stop-color="#FFC93A"/></linearGradient><filter id="blur"><feGaussianBlur stdDeviation="18"/></filter><radialGradient id="bg" cx=".5" cy=".5" r=".8"><stop stop-color="#152B68"/><stop offset="1" stop-color="#07122F"/></radialGradient></defs><rect width="1600" height="500" fill="url(#bg)"/><g fill="none" stroke-linecap="round"><path d="M-50 360 C220 110 360 470 610 260 S990 120 1260 310 S1500 380 1680 150" stroke="url(#g)" stroke-width="80" opacity=".18" filter="url(#blur)"/><path d="M-50 360 C220 110 360 470 610 260 S990 120 1260 310 S1500 380 1680 150" stroke="url(#g)" stroke-width="12" opacity=".9"/><path d="M-80 420 C180 210 390 500 650 320 S1030 190 1290 350 S1510 410 1690 230" stroke="url(#g)" stroke-width="5" opacity=".55"/></g></svg>"""
SPECTRUM_MESH = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><defs><radialGradient id="a"><stop stop-color="#2D7FF9" stop-opacity=".62"/><stop offset="1" stop-color="#2D7FF9" stop-opacity="0"/></radialGradient><radialGradient id="b"><stop stop-color="#7B4DFF" stop-opacity=".65"/><stop offset="1" stop-color="#7B4DFF" stop-opacity="0"/></radialGradient><radialGradient id="c"><stop stop-color="#FF2D8E" stop-opacity=".48"/><stop offset="1" stop-color="#FF2D8E" stop-opacity="0"/></radialGradient><radialGradient id="d"><stop stop-color="#FF9D2E" stop-opacity=".44"/><stop offset="1" stop-color="#FF9D2E" stop-opacity="0"/></radialGradient><filter id="blur"><feGaussianBlur stdDeviation="90"/></filter></defs><rect width="1600" height="1000" fill="#07122F"/><g filter="url(#blur)"><ellipse cx="180" cy="780" rx="520" ry="300" fill="url(#a)"/><ellipse cx="650" cy="220" rx="580" ry="380" fill="url(#b)"/><ellipse cx="1260" cy="350" rx="520" ry="320" fill="url(#c)"/><ellipse cx="1430" cy="900" rx="480" ry="260" fill="url(#d)"/></g></svg>"""
GRID_DARK = """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><path d="M64 0H0V64" fill="none" stroke="#7B4DFF" stroke-opacity=".11" stroke-width="1"/><circle cx="1" cy="1" r="1" fill="#2D7FF9" fill-opacity=".22"/></svg>"""
SPARK_ORB = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="o"><stop stop-color="#FF2D8E"/><stop offset=".45" stop-color="#7B4DFF"/><stop offset="1" stop-color="#2D7FF9" stop-opacity="0"/></radialGradient><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#FFC93A"/><stop offset="1" stop-color="#FF2D8E"/></linearGradient></defs><circle cx="256" cy="256" r="220" fill="url(#o)" opacity=".55"/><path d="M256 88c20 86 62 128 148 148-86 20-128 62-148 148-20-86-62-128-148-148 86-20 128-62 148-148Z" fill="url(#s)"/><circle cx="256" cy="256" r="174" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4"/></svg>"""

CROPS = [
    ("image_studio", (556, 194, 1157, 891), "radiant-glow-serum", {"square": (1024, 1024), "portrait": (1024, 1280), "landscape": (1600, 900), "thumb": (480, 480)}),
    ("homepage", (420, 94, 904, 468), "creative-workspace-marketing", {"landscape": (1440, 900), "card": (960, 720), "thumb": (480, 360)}),
    ("homepage", (22, 1420, 918, 1646), "spectrum-cta-banner", {"wide": (1600, 400), "og": (1200, 630)}),
    ("models", (536, 60, 918, 365), "model-cubes", {"landscape": (1200, 800), "square": (900, 900)}),
    ("tools", (450, 54, 876, 370), "creative-toolbox", {"landscape": (1200, 800), "square": (900, 900)}),
    ("pricing", (520, 48, 915, 338), "pricing-k-cube", {"landscape": (1200, 800), "square": (900, 900)}),
    ("enterprise", (406, 91, 914, 465), "enterprise-architecture", {"landscape": (1440, 900), "card": (960, 600)}),
    ("ecommerce", (421, 87, 904, 469), "ecommerce-workspace", {"landscape": (1440, 900), "card": (960, 600)}),
    ("assets", (432, 592, 671, 793), "summer-collection", {"landscape": (1200, 800), "square": (900, 900), "thumb": (480, 360)}),
    ("assets", (676, 592, 914, 793), "hydrating-cream", {"landscape": (1200, 800), "square": (900, 900), "thumb": (480, 360)}),
    ("assets", (919, 592, 1158, 793), "lifestyle-portrait", {"portrait": (900, 1200), "square": (900, 900), "thumb": (480, 480)}),
    ("assets", (676, 804, 914, 995), "sunlit-serum", {"landscape": (1200, 800), "square": (900, 900), "thumb": (480, 360)}),
    ("assets", (919, 804, 1158, 995), "night-repair-cream", {"landscape": (1200, 800), "square": (900, 900), "thumb": (480, 360)}),
    ("customers", (33, 354, 205, 654), "case-skincare", {"portrait": (900, 1200), "thumb": (450, 600)}),
    ("customers", (211, 354, 375, 654), "case-sneaker", {"portrait": (900, 1200), "thumb": (450, 600)}),
    ("customers", (562, 354, 724, 654), "case-coffee", {"portrait": (900, 1200), "thumb": (450, 600)}),
    ("customers", (733, 354, 907, 654), "case-headphones", {"portrait": (900, 1200), "thumb": (450, 600)}),
    ("product_ads", (375, 115, 916, 610), "campaign-builder-marketing", {"landscape": (1440, 1000), "card": (960, 667)}),
    ("product_ad_dashboard", (221, 248, 596, 566), "selected-product-panel", {"landscape": (1200, 900), "square": (900, 900)}),
]


def crop_and_save(source: Path, box: tuple[int, int, int, int], base: str, variants: dict[str, tuple[int, int]]) -> None:
    image = Image.open(source).convert("RGB").crop(box)
    image = image.filter(ImageFilter.UnsharpMask(radius=1.0, percent=90, threshold=3))
    image.save(MEDIA / f"{base}-source.png", optimize=True)
    for suffix, size in variants.items():
        target = ImageOps.fit(image, size, method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
        target.save(MEDIA / f"{base}-{suffix}.webp", "WEBP", quality=88, method=6)
        target.save(MEDIA / f"{base}-{suffix}.jpg", "JPEG", quality=90, optimize=True, progressive=True)


(BACKGROUNDS / "spectrum-wave-dark.svg").write_text(SPECTRUM_WAVE)
(BACKGROUNDS / "spectrum-mesh-dark.svg").write_text(SPECTRUM_MESH)
(BACKGROUNDS / "grid-dark.svg").write_text(GRID_DARK)
(ILLUSTRATIONS / "spark-orb.svg").write_text(SPARK_ORB)

for source_key, box, base, variants in CROPS:
    crop_and_save(SOURCES[source_key], box, base, variants)

lineage = [
    {"source": str(SOURCES[source_key].relative_to(ROOT)), "crop_box": box, "output_base": base, "variants": variants}
    for source_key, box, base, variants in CROPS
]
(ROOT / "assets/source-lineage.json").write_text(json.dumps(lineage, indent=2))
print(f"Rebuilt {len(CROPS)} source crops in {MEDIA}")
