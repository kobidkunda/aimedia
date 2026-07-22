# Browser Video Normalization

Browser-uploaded video remains quarantined until `worker-media` has probed and
validated it. This prevents a MIME-valid but undecodable video, including
Gemini VP9/yuv444p WebM output, from being exposed through a signed asset URL.

The browser watermark pipeline produces a SHA-256 checksum for both image and
video outputs before requesting the clean-upload receipt. It uses Web Crypto
when `crypto.subtle.digest` is available and a bundled SHA-256 fallback when a
browser or dedicated worker does not expose that API. A missing Web Crypto API
must not prevent an otherwise valid cleaned derivative from being finalized.

The normalization worker accepts only a decoded video stream and publishes an
WebM delivery asset with VP9 video, `yuv420p` pixel format, and Opus audio when
an audio stream exists. FFprobe verifies the result
before the asset becomes `ACTIVE`.

The source object remains in the uploads bucket until final storage and the
database transaction succeed. It is deleted after success. Corrupt or
unconvertible inputs leave the asset quarantined and the job failed; they are
not downloadable or usable by later media workflows.

Operate the media worker with FFmpeg and FFprobe available. The production
worker image installs FFmpeg. Use `corepack pnpm worker:media` or
`corepack pnpm worker:all` while developing.
