#!/usr/bin/env python3
"""Build a root-extractable Kalpivo update.zip from an application checkout."""
from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

FULL_PATHS = [
    'DESIGN.md',
    'applications/web/package.json',
    'applications/web/AGENTS.md',
    'applications/web/feature-manifest.json',
    'applications/web/next.config.ts',
    'applications/web/src/app',
    'applications/web/src/components',
    'applications/web/src/data',
    'applications/web/src/lib',
    'applications/web/public/brand',
    'applications/web/public/kalpivo-v2',
    'applications/web/scripts/verify-kalpivo-v2-assets.mjs',
    'packages/ui/src',
    'docs/kalpivo-ui-upgrade',
    'tools/kalpivo-update',
]
SAFE_PATHS = [
    'DESIGN.md',
    'applications/web/package.json',
    'applications/web/src/app/design-preview',
    'applications/web/src/app/kalpivo-foundation.css',
    'applications/web/src/components/kalpivo-v2',
    'applications/web/src/components/brand',
    'applications/web/src/components/brand.tsx',
    'applications/web/src/data/kalpivo-v2-preview-data.ts',
    'applications/web/src/lib/brand-config.ts',
    'applications/web/public/brand',
    'applications/web/public/kalpivo-v2',
    'applications/web/scripts/verify-kalpivo-v2-assets.mjs',
    'packages/ui/src',
    'docs/kalpivo-ui-upgrade',
    'tools/kalpivo-update',
]

REFERENCE_MAP = {
    'reference-ui/frontend/01-homepage.png': 'neon_ui_design_for_kalpivo_platform.png',
    'reference-ui/frontend/02-features.png': 'polished_ai_platform_landing_page_design.png',
    'reference-ui/frontend/03-product-ads.png': 'kalpivo_ai_powered_campaign_builder_interface.png',
    'reference-ui/frontend/04-models.png': 'futuristic_ai_model_selection_dashboard.png',
    'reference-ui/frontend/05-templates.png': 'creative_templates_marketplace_ui_preview.png',
    'reference-ui/frontend/06-tools.png': 'ai_creative_tools_platform_ui_design.png',
    'reference-ui/frontend/07-pricing.png': 'kalpivo_pricing_page_mockup.png',
    'reference-ui/frontend/08-ecommerce.png': 'kalpivo_ecommerce_workflow_landing_page.png',
    'reference-ui/frontend/09-customers.png': 'kalpivo_case_studies_and_success_stories.png',
    'reference-ui/frontend/10-enterprise.png': 'kalpivo_enterprise_ai_platform_landing_page.png',
    'reference-ui/user-dashboard/01-home.png': 'modern_saas_dashboard_with_neon_accents.png',
    'reference-ui/user-dashboard/02-create.png': 'creative_platform_dashboard_with_neon_accents.png',
    'reference-ui/user-dashboard/03-projects.png': 'dashboard_ui_for_creative_platform_kalpivo.png',
    'reference-ui/user-dashboard/04-assets.png': 'kalpivo_digital_asset_management_dashboard.png',
    'reference-ui/user-dashboard/05-image-studio.png': 'ai_image_generation_studio_interface.png',
    'reference-ui/user-dashboard/06-video-studio.png': 'ai_video_creation_dashboard_preview.png',
    'reference-ui/user-dashboard/07-product-ad.png': 'kalpivo_product_ad_builder_dashboard.png',
    'reference-ui/user-dashboard/08-templates.png': 'template_selection_on_kalpivo_platform.png',
    'reference-ui/user-dashboard/09-analytics.png': 'modern_analytics_dashboard_with_neon_accents.png',
    'reference-ui/user-dashboard/10-billing.png': 'modern_billing_dashboard_with_glowing_accents.png',
    'reference-ui/admin-dashboard/01-overview.png': 'admin_dashboard_overview_with_neon_accents.png',
    'reference-ui/admin-dashboard/02-users.png': 'user_management_dashboard_interface.png',
    'reference-ui/admin-dashboard/03-workspaces.png': 'dashboard_with_neon_aesthetics_and_metrics.png',
    'reference-ui/admin-dashboard/04-providers.png': 'neon_themed_saas_providers_dashboard.png',
    'reference-ui/admin-dashboard/05-models.png': 'kalpivo_admin_dashboard_interface.png',
    'reference-ui/admin-dashboard/06-routing.png': 'kalpivo_routing_ai_dashboard_interface.png',
    'reference-ui/admin-dashboard/07-jobs-queues.png': 'sleek_saas_dashboard_with_neon_accents.png',
    'reference-ui/admin-dashboard/08-revenue.png': 'kalpivo_revenue_and_billing_dashboard.png',
    'reference-ui/admin-dashboard/09-trust-support.png': 'kalpivo_admin_dashboard_moderation_support.png',
    'reference-ui/admin-dashboard/10-infrastructure.png': 'futuristic_admin_dashboard_interface.png',
}
BRAND_REFERENCES = [
    'kalpivo_brand_identity_guidelines_mockup.png',
    'Screenshot 2026-07-22 at 3.27.32\u202fAM.png',
    'a_large_composite_branding_board_image_overall_sc.png',
    'a_clean_graphic_design_presentation_image_overall.png',
    'a_high_resolution_graphic_design_mockup_brand_bo.png',
    'a_clean_flat_graphic_design_showcase_collage_over.png',
    'a_clean_product_branding_style_collage_image_over.png',
    'a_clean_graphic_design_mockup_collage_overall_sce.png',
    'a_clean_graphic_design_compilation_a_large_image.png',
    'a_clean_graphic_design_mockup_image_overall_scene.png',
    'a_clean_high_resolution_graphic_design_presentati.png',
    'a_clean_graphic_design_showcase_collage_on_a_black.png',
]


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def copy_entry(repo: Path, rel: str, destination: Path) -> None:
    source = repo / rel
    if not source.exists():
        return
    target = destination / rel
    if source.is_dir():
        shutil.copytree(source, target, dirs_exist_ok=True)
    else:
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)


def list_files(root: Path) -> dict[str, dict]:
    out = {}
    for path in sorted(p for p in root.rglob('*') if p.is_file()):
        rel = str(path.relative_to(root)).replace('\\', '/')
        out[rel] = {'sha256': sha256(path), 'bytes': path.stat().st_size}
    return out


def run_git_patch(repo: Path, output: Path, base_ref: str) -> None:
    result = subprocess.run(
        ['git', 'diff', '--binary', '--full-index', base_ref, '--',
         'DESIGN.md', 'applications/web', 'packages/ui/src', 'docs/kalpivo-ui-upgrade', 'tools/kalpivo-update'],
        cwd=repo, capture_output=True,
    )
    if result.returncode:
        raise SystemExit(result.stderr.decode('utf-8', errors='replace'))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(result.stdout)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', default='.')
    parser.add_argument('--output', default='update.zip')
    parser.add_argument('--references', help='directory containing generated reference PNG files')
    parser.add_argument('--lineage', help='optional source-lineage.json')
    parser.add_argument('--base-ref', default='HEAD', help='git ref representing the pre-update application')
    args = parser.parse_args()

    repo = Path(args.repo).resolve()
    output = Path(args.output).resolve()
    references = Path(args.references).resolve() if args.references else None
    if not (repo / 'applications/web/package.json').is_file():
        raise SystemExit('Not an aimedia application root')

    with tempfile.TemporaryDirectory(prefix='kalpivo-update-') as temp:
        stage = Path(temp)
        for name in ('extract_update', 'extract_update.py', 'extract_update.ps1'):
            shutil.copy2(repo / 'tools/kalpivo-update' / name, stage / name)
        (stage / 'patches').mkdir()
        run_git_patch(repo, stage / 'patches/0001-kalpivo-complete-ui-update.patch', args.base_ref)

        for mode, paths in (('full', FULL_PATHS), ('safe', SAFE_PATHS)):
            payload = stage / 'payload' / mode
            for rel in paths:
                copy_entry(repo, rel, payload)

        shutil.copytree(repo / 'tools/kalpivo-update/template-pages', stage / 'templates', dirs_exist_ok=True)
        shutil.copytree(repo / 'docs/kalpivo-ui-upgrade', stage / 'docs', dirs_exist_ok=True)

        if references:
            for target_rel, source_name in REFERENCE_MAP.items():
                source = references / source_name
                if not source.is_file():
                    raise SystemExit(f'Missing reference image: {source}')
                target = stage / target_rel
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, target)
            brand_dir = stage / 'reference-branding'
            brand_dir.mkdir(parents=True, exist_ok=True)
            for source_name in BRAND_REFERENCES:
                source = references / source_name
                if source.is_file():
                    shutil.copy2(source, brand_dir / source.name)

        if args.lineage:
            lineage = Path(args.lineage).resolve()
            if lineage.is_file():
                shutil.copy2(lineage, stage / 'source-lineage.json')

        runtime_assets = []
        runtime_root = repo / 'applications/web/public/kalpivo-v2'
        for path in sorted(p for p in runtime_root.rglob('*') if p.is_file()):
            runtime_assets.append({
                'path': '/' + str(path.relative_to(repo / 'applications/web/public')).replace('\\', '/'),
                'source_path': str(path.relative_to(repo)).replace('\\', '/'),
                'bytes': path.stat().st_size,
                'sha256': sha256(path),
                'mime': mimetypes.guess_type(path.name)[0] or 'application/octet-stream',
            })
        (stage / 'runtime-asset-inventory.json').write_text(json.dumps(runtime_assets, indent=2) + '\n')

        manifest = {
            'name': 'Kalpivo complete frontend update',
            'version': '2026.07.22.2',
            'target': 'aimedia main application root',
            'default_mode': 'full',
            'payloads': {
                'full': {'files': list_files(stage / 'payload/full')},
                'safe': {'files': list_files(stage / 'payload/safe')},
            },
            'reference_ui_count': len(REFERENCE_MAP) if references else 0,
            'runtime_asset_count': len(runtime_assets),
            'template_count': len(list((stage / 'templates').rglob('*.tsx.example'))),
        }
        (stage / 'update-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
        (stage / 'START-HERE.md').write_text('''# Apply the Kalpivo update\n\n1. Put `update.zip` in the main application root.\n2. Extract it in that directory.\n3. Preview: `./extract_update --dry-run`.\n4. Apply the complete frontend update: `./extract_update`.\n5. Optional safe mode: `./extract_update --mode safe`.\n6. Full validation: `./extract_update --run-checks`.\n7. Roll back: `./extract_update --rollback`.\n\nThe installer creates a timestamped backup before copying any file. The package contains a Git patch, a binary-safe full overlay, all production image assets, 30 route templates, detailed path documentation and the complete UI reference set.\n''')

        checks = []
        for path in sorted(p for p in stage.rglob('*') if p.is_file() and p.name != 'MANIFEST-SHA256.txt'):
            checks.append(f'{sha256(path)}  {str(path.relative_to(stage)).replace(chr(92), "/")}')
        (stage / 'MANIFEST-SHA256.txt').write_text('\n'.join(checks) + '\n')

        output.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=7) as archive:
            for path in sorted(p for p in stage.rglob('*') if p.is_file()):
                arcname = str(path.relative_to(stage)).replace('\\', '/')
                info = zipfile.ZipInfo.from_file(path, arcname)
                if arcname in {'extract_update', 'extract_update.py'}:
                    info.external_attr = (0o100755 << 16)
                with path.open('rb') as source:
                    archive.writestr(info, source.read(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=7)
        print(output)


if __name__ == '__main__':
    main()
