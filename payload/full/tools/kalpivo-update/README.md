# Kalpivo self-contained update builder

`build_update_zip.py` creates a root-level `update.zip`. Extract it directly into an application root and run `./extract_update` or `python3 extract_update.py`.

The generated package contains a binary-safe overlay, a Git patch for text changes, all runtime Kalpivo image assets, 30 coded page templates, full UI reference images when supplied, checksums, automatic backup and rollback.
