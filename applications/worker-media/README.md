# worker-media

Media worker for FFmpeg, FFprobe, Sharp and isolated media processing.

Run from the repository root:

```sh
corepack pnpm --filter @iss/worker-media start
corepack pnpm --filter @iss/worker-media typecheck
corepack pnpm --filter @iss/worker-media test
corepack pnpm --filter @iss/worker-media smoke:watermark:image
```

Visible Gemini watermark removal is executed only by `@pilio/gemini-watermark-remover@1.0.29` through the internal `@iss/watermark-engine` wrapper. The worker validates decoded media, reserves and settles credits, verifies temporary-object checksums before promotion, writes asset lineage and removes temporary output on every exit path.

The image smoke command uses `docs/data/mario_PNG125.png`, a committed fixture verified by the public Node SDK. It requires `meta.applied`, a detected position, and a different SHA-256 output. A video smoke command must use a committed supported Gemini visible-watermark fixture; none is currently present, so no video smoke assertion is published yet.
