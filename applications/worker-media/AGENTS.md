# Media Worker

- Own FFmpeg/FFprobe/Sharp/native media processing only.
- Use isolated temporary workspaces, explicit resource limits, safe argument arrays, and no shell interpolation from user input.
- Validate MIME type, codec, duration, dimensions, frame rate, file size, and output integrity.
- Jobs must be cancellable, idempotent, retry-safe, observable, and clean temporary files on every exit path.
- Store results in MinIO and metadata/status in PostgreSQL; do not keep permanent state locally.
