# MinIO Configuration

The `minio-init` service creates private buckets for uploads, generated files, thumbnails, invoices, temporary files, and exports. Bucket names are controlled by `.env` so application code and infrastructure agree.

## Buckets

- `MINIO_BUCKET_UPLOADS`: direct uploads and upload quarantine prefixes.
- `MINIO_BUCKET_GENERATED`: durable generated media.
- `MINIO_BUCKET_THUMBNAILS`: previews, thumbnails and proxies.
- `MINIO_BUCKET_INVOICES`: invoice PDFs and credit-note PDFs.
- `MINIO_BUCKET_TEMP`: temporary files that can expire.
- `MINIO_BUCKET_EXPORTS`: packaged exports and signed downloads.

## Policies

All buckets are private. Browser access must use application-generated signed URLs only. The initialization job applies lifecycle expiration for temporary objects and quarantined uploads.

## Backup and Restore

Run `./infrastructure/scripts/backup-minio.sh` to create a checksumed object backup under `infrastructure/backups/minio/`. Restore with `./infrastructure/scripts/restore-minio.sh infrastructure/backups/minio/<timestamp>`.
