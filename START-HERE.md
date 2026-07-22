# Apply the Kalpivo update

1. Put `update.zip` in the main application root.
2. Extract it in that directory.
3. Preview: `./extract_update --dry-run`.
4. Apply the complete frontend update: `./extract_update`.
5. Optional safe mode: `./extract_update --mode safe`.
6. Full validation: `./extract_update --run-checks`.
7. Roll back: `./extract_update --rollback`.

The installer creates a timestamped backup before copying any file. The package contains a Git patch, a binary-safe full overlay, all production image assets, 30 route templates, detailed path documentation and the complete UI reference set.
