#!/usr/bin/env python3
"""Apply or roll back the self-contained Kalpivo frontend update package."""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from typing import Iterable

PACKAGE_ROOT = Path(__file__).resolve().parent
MANIFEST_PATH = PACKAGE_ROOT / "update-manifest.json"
STATE_NAME = ".kalpivo-update-last.json"
BACKUP_ROOT_NAME = ".kalpivo-update-backups"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def validate_repo(root: Path) -> None:
    required = [root / "package.json", root / "applications/web/package.json"]
    missing = [str(path.relative_to(root)) for path in required if not path.is_file()]
    if missing:
        raise SystemExit(
            "This directory is not the expected application root. Missing: " + ", ".join(missing)
        )


def iter_payload(payload_root: Path) -> Iterable[Path]:
    return sorted(path for path in payload_root.rglob("*") if path.is_file())


def verify_payload(manifest: dict, mode: str) -> list[Path]:
    payload_root = PACKAGE_ROOT / "payload" / mode
    if not payload_root.is_dir():
        raise SystemExit(f"Missing package payload: {payload_root}")
    expected = manifest["payloads"][mode]["files"]
    actual_paths = list(iter_payload(payload_root))
    actual = {str(path.relative_to(payload_root)).replace(os.sep, "/"): path for path in actual_paths}
    missing = sorted(set(expected) - set(actual))
    unexpected = sorted(set(actual) - set(expected))
    bad = []
    for rel, metadata in expected.items():
        path = actual.get(rel)
        if path and sha256(path) != metadata["sha256"]:
            bad.append(rel)
    if missing or unexpected or bad:
        details = []
        if missing:
            details.append("missing: " + ", ".join(missing[:20]))
        if unexpected:
            details.append("unexpected: " + ", ".join(unexpected[:20]))
        if bad:
            details.append("checksum mismatch: " + ", ".join(bad[:20]))
        raise SystemExit("Payload verification failed: " + "; ".join(details))
    return actual_paths


def run(command: list[str], cwd: Path, check: bool = True) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, cwd=cwd, text=True, capture_output=True, check=check)


def apply_git_patch(root: Path, dry_run: bool) -> str:
    patch = PACKAGE_ROOT / "patches/0001-kalpivo-complete-ui-update.patch"
    if not patch.is_file() or not (root / ".git").exists() or not shutil.which("git"):
        return "not-used"
    check_result = run(["git", "apply", "--check", str(patch)], root, check=False)
    if check_result.returncode == 0:
        if not dry_run:
            run(["git", "apply", "--whitespace=nowarn", str(patch)], root)
        return "would-apply" if dry_run else "applied"
    reverse = run(["git", "apply", "--reverse", "--check", str(patch)], root, check=False)
    if reverse.returncode == 0:
        return "already-applied"
    return "overlay-fallback"


def make_backup(root: Path, relative_files: list[str], dry_run: bool) -> tuple[Path, list[str]]:
    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    backup = root / BACKUP_ROOT_NAME / stamp
    created: list[str] = []
    if dry_run:
        return backup, created
    for rel in relative_files:
        source = root / rel
        if source.is_file():
            target = backup / "files" / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
        elif not source.exists():
            created.append(rel)
    backup.mkdir(parents=True, exist_ok=True)
    (backup / "backup-manifest.json").write_text(
        json.dumps({"created": created, "files": relative_files}, indent=2) + "\n",
        encoding="utf-8",
    )
    return backup, created


def copy_payload(root: Path, mode: str, dry_run: bool) -> list[str]:
    payload_root = PACKAGE_ROOT / "payload" / mode
    copied: list[str] = []
    for source in iter_payload(payload_root):
        rel = str(source.relative_to(payload_root)).replace(os.sep, "/")
        copied.append(rel)
        if dry_run:
            continue
        target = root / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
    return copied


def run_verification(root: Path, run_checks: bool) -> list[dict]:
    results: list[dict] = []
    verifier = root / "applications/web/scripts/verify-kalpivo-v2-assets.mjs"
    if verifier.is_file() and shutil.which("node"):
        result = run(["node", str(verifier)], root, check=False)
        results.append({"command": "verify:kalpivo", "code": result.returncode, "output": (result.stdout + result.stderr).strip()})
        if result.returncode:
            raise SystemExit("Kalpivo asset/template verification failed:\n" + (result.stdout + result.stderr))
    if run_checks:
        if not shutil.which("corepack"):
            raise SystemExit("--run-checks requested but corepack is unavailable")
        for command in (
            ["corepack", "pnpm", "lint"],
            ["corepack", "pnpm", "typecheck"],
            ["corepack", "pnpm", "test"],
            ["corepack", "pnpm", "build"],
        ):
            result = run(command, root, check=False)
            results.append({"command": " ".join(command), "code": result.returncode, "output": (result.stdout + result.stderr)[-12000:]})
            if result.returncode:
                raise SystemExit(f"Validation failed: {' '.join(command)}")
    return results


def rollback(root: Path, state_path: Path, dry_run: bool) -> None:
    if not state_path.is_file():
        raise SystemExit(f"No update state found at {state_path}")
    state = load_json(state_path)
    backup = Path(state["backup"])
    manifest = load_json(backup / "backup-manifest.json")
    for rel in manifest.get("created", []):
        target = root / rel
        if dry_run:
            print(f"remove {rel}")
        elif target.is_file() or target.is_symlink():
            target.unlink()
    files_root = backup / "files"
    if files_root.exists():
        for source in sorted(path for path in files_root.rglob("*") if path.is_file()):
            rel = source.relative_to(files_root)
            target = root / rel
            if dry_run:
                print(f"restore {rel}")
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, target)
    if not dry_run:
        state_path.unlink(missing_ok=True)
    print(f"Rollback {'previewed' if dry_run else 'completed'} from {backup}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".", help="application root; default is current directory")
    parser.add_argument("--mode", choices=("full", "safe"), default="full", help="full frontend overlay or safe design-system-only overlay")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--run-checks", action="store_true", help="also run lint, typecheck, tests and build")
    parser.add_argument("--rollback", action="store_true", help="restore the most recent update backup")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    validate_repo(root)
    state_path = root / STATE_NAME
    if args.rollback:
        rollback(root, state_path, args.dry_run)
        return
    if not MANIFEST_PATH.is_file():
        raise SystemExit(f"Missing update manifest: {MANIFEST_PATH}")
    manifest = load_json(MANIFEST_PATH)
    payload_files = verify_payload(manifest, args.mode)
    relative_files = [
        str(path.relative_to(PACKAGE_ROOT / "payload" / args.mode)).replace(os.sep, "/")
        for path in payload_files
    ]
    backup, _ = make_backup(root, relative_files, args.dry_run)
    patch_status = apply_git_patch(root, args.dry_run)
    copied = copy_payload(root, args.mode, args.dry_run)

    if args.dry_run:
        print(f"Dry run complete: mode={args.mode}, files={len(copied)}, patch={patch_status}")
        print(f"Backup would be written to {backup}")
        return

    verification = run_verification(root, args.run_checks)
    state = {
        "package_version": manifest["version"],
        "mode": args.mode,
        "applied_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "backup": str(backup),
        "patch": patch_status,
        "files": copied,
        "verification": verification,
    }
    state_path.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    print(f"Kalpivo update applied: {len(copied)} files, mode={args.mode}, patch={patch_status}")
    print(f"Backup: {backup}")
    print(f"Rollback: python3 {Path(__file__).name} --root {root} --rollback")


if __name__ == "__main__":
    main()
