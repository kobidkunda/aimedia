# Installing `update.zip`

Place `update.zip` in the application root, alongside `package.json` and `applications/`. Extract the archive in place.

```bash
unzip update.zip
./extract_update --dry-run
./extract_update
```

The default mode applies the complete frontend overlay supplied in the package. It includes all current page code, shared components, Kalpivo design tokens, brand assets, product/banner assets, screen templates and implementation documentation.

Use safe mode to install only the design system, assets, preview templates and documentation while preserving all other frontend files:

```bash
./extract_update --mode safe
```

Run all project checks after dependencies and environment configuration are available:

```bash
./extract_update --run-checks
```

The installer creates `.kalpivo-update-backups/<timestamp>/` and writes `.kalpivo-update-last.json`. Roll back with:

```bash
./extract_update --rollback
```

Windows PowerShell:

```powershell
Expand-Archive .\update.zip -DestinationPath . -Force
.\extract_update.ps1 --dry-run
.\extract_update.ps1
```
