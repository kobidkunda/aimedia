Yes. The implementation should use **`GargantuaX/gemini-watermark-remover` as the sole real removal engine**, replacing the proposed custom OpenCV/LaMa engine.

The package is MIT-licensed, published as `@pilio/gemini-watermark-remover`, supports image and video inputs, uses reverse alpha blending for Gemini’s visible overlay, and exposes public Node and video SDK entry points. Version `1.0.29` fixes packaged CLI video processing and includes its video preview page, ONNX models, and browser runtime assets. ([GitHub][1])

# Revised Production Architecture

```text
Upload
→ MinIO source asset
→ attestation validation
→ credit reservation
→ BullMQ media job
→ worker-media
→ @pilio/gemini-watermark-remover
→ validate transformed result
→ MinIO output asset
→ settle/release credits
→ audit event
→ before/after comparison
```

The package handles removal. Your application remains responsible for:

* Authentication and authorization
* Ownership attestation
* Uploads and storage
* Queues and workers
* Credits
* Cancellation and retry
* Asset lineage
* Metadata probing
* Abuse controls
* Audit logs
* UI comparison
* Output validation

---

# 1. Install Exact Dependencies

Run from the monorepo root:

```bash
pnpm --filter @iss/worker-media add \
  @pilio/gemini-watermark-remover@1.0.29 \
  sharp@0.34.5 \
  playwright@1.58.2 \
  execa \
  file-type \
  mime-types \
  tmp-promise \
  p-limit \
  zod
```

Install Chromium:

```bash
pnpm --filter @iss/worker-media exec \
  playwright install --with-deps chromium
```

The package requires `sharp` for its default Node image codec. Its video SDK dynamically loads Playwright and uses a headless Chromium page to run the packaged video engine. ([GitHub][1])

Pin the version in `pnpm-lock.yaml`. Do not install with `latest` in production.

---

# 2. Add an Internal Wrapper Package

Create:

```text
packages/watermark-engine/
├── package.json
├── src/
│   ├── index.ts
│   ├── image-remover.ts
│   ├── video-remover.ts
│   ├── validation.ts
│   ├── errors.ts
│   ├── types.ts
│   └── metadata.ts
└── tests/
```

This prevents the worker from depending directly on third-party implementation details.

## `package.json`

```json
{
  "name": "@iss/watermark-engine",
  "private": true,
  "type": "module",
  "dependencies": {
    "@pilio/gemini-watermark-remover": "1.0.29",
    "sharp": "0.34.5",
    "playwright": "1.58.2",
    "zod": "^4.0.0"
  }
}
```

Only use public imports:

```typescript
import {
  removeWatermarkFromBuffer
} from "@pilio/gemini-watermark-remover/node";

import {
  removeVideoWatermarkFromFile
} from "@pilio/gemini-watermark-remover/video";
```

Do not import:

```text
@pilio/gemini-watermark-remover/src/core/*
@pilio/gemini-watermark-remover/dist/*
```

Those paths are private and may change.

---

# 3. Real Image Removal

Create:

```text
packages/watermark-engine/src/image-remover.ts
```

Implementation responsibilities:

1. Read the uploaded image buffer.
2. Verify its real MIME type.
3. Decode through `sharp`.
4. Call `removeWatermarkFromBuffer`.
5. Encode to the requested output format.
6. Inspect `result.meta`.
7. Reject a false success when `meta.applied !== true`.
8. Return the transformed bytes and metadata.

Suggested interface:

```typescript
export interface RemoveImageInput {
  input: Buffer;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  outputFormat: "png" | "jpeg" | "webp";
}

export interface RemoveImageResult {
  output: Buffer;
  outputMimeType: string;
  width: number;
  height: number;
  metadata: {
    applied: boolean;
    skipReason: string | null;
    decisionTier: string | null;
    watermarkPosition: {
      x: number;
      y: number;
      width: number;
      height: number;
    } | null;
    alphaGain: number;
    passCount: number;
  };
}
```

The package already reports detection, selected position, confidence-related information, decision tier, skip reason and whether removal was applied. ([GitHub][2])

## Image policy

When the engine returns:

```typescript
meta.applied === false
```

mark the job as:

```text
NEEDS_REVIEW
```

or fail it with:

```text
WATERMARK_NOT_DETECTED
```

Do not create a successful output identical to the input.

---

# 4. Real Video Removal

Create:

```text
packages/watermark-engine/src/video-remover.ts
```

Use:

```typescript
removeVideoWatermarkFromFile(inputPath, {
  outputPath,
  mimeType,
  timeoutMs,
  allowLowConfidence: false,
  denoiseBackend: "allenk-fdncnn-browser-spike"
});
```

The package’s default video path:

1. Starts headless Chromium.
2. Opens the packaged video-processing page.
3. Loads the uploaded file.
4. Runs the included ONNX-based watermark cleanup.
5. Exports the transformed video.
6. Returns the output buffer and processing metadata. ([GitHub][3])

Supported input routing includes:

* MP4
* M4V
* WebM
* MOV

The package CLI and video SDK explicitly route those formats through the video removal path. ([GitHub][4])

## Recommended options

```typescript
const result = await removeVideoWatermarkFromFile(inputPath, {
  outputPath,
  mimeType,
  denoiseBackend: "allenk-fdncnn-browser-spike",
  allowLowConfidence: false,
  timeoutMs: 15 * 60 * 1000,
  videoBitrate: calculatedBitrate,
  adaptiveAlpha: true
});
```

Do not expose these controls directly to browser requests:

* `denoiseBackend`
* `allowLowConfidence`
* `alphaGain`
* `alphaProfile`
* Internal preview-page location

Define approved server presets instead.

---

# 5. Worker-Media Integration

Create:

```text
applications/worker-media/src/processors/
└── remove-gemini-watermark.ts
```

Processing flow:

```text
VALIDATING
DOWNLOADING
PROBING
REMOVING_WATERMARK
VALIDATING_OUTPUT
UPLOADING
FINALIZING
COMPLETED
```

Implementation sequence:

1. Load the database job.
2. Confirm operation is `remove_visible_watermark`.
3. Validate attestation.
4. Verify input asset ownership.
5. Confirm credit reservation.
6. Create an isolated temporary directory.
7. Download the source from MinIO.
8. Detect MIME from bytes.
9. Probe image or video.
10. Call the appropriate wrapper.
11. Update real job progress.
12. Validate the transformed output.
13. Upload to a temporary MinIO key.
14. Verify uploaded checksum.
15. Promote to the final key.
16. Create output asset.
17. Persist transformation metadata.
18. Settle credits.
19. Write audit event.
20. Mark job successful.
21. Delete temporary files.

Always clean the directory in `finally`.

---

# 6. Temporary Directory Structure

```text
/tmp/iss-watermark/{jobId}/
├── input.png
├── input.mp4
├── output.png
├── output.mp4
├── poster.webp
└── metadata.json
```

Requirements:

* One directory per job
* Randomized job identifier
* Never use the original filename as a shell argument
* Maximum directory size
* Automatic cleanup after completion or failure
* Periodic stale-directory cleanup

---

# 7. Docker Worker Changes

Update:

```text
applications/worker-media/Dockerfile
```

Use a Playwright-compatible base image or install its dependencies.

Recommended:

```dockerfile
FROM mcr.microsoft.com/playwright:v1.58.2-noble
```

Install:

```dockerfile
RUN corepack enable
RUN apt-get update && apt-get install -y \
    ffmpeg \
    fonts-noto-core \
    fonts-noto-color-emoji \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*
```

Then:

```dockerfile
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @iss/worker-media build
```

Run Chromium without public browser access. The container does not need a publicly exposed port.

Recommended limits:

```yaml
worker-media:
  shm_size: "2gb"
  deploy:
    resources:
      limits:
        cpus: "4"
        memory: 8G
```

Video processing through headless Chromium can consume substantial memory. Limit video concurrency separately from image concurrency.

---

# 8. Separate Image and Video Concurrency

Configure:

```text
WATERMARK_IMAGE_CONCURRENCY=4
WATERMARK_VIDEO_CONCURRENCY=1
WATERMARK_VIDEO_TIMEOUT_MS=900000
WATERMARK_MAX_VIDEO_SECONDS=60
WATERMARK_MAX_VIDEO_BYTES=104857600
WATERMARK_MAX_IMAGE_BYTES=26214400
```

Use separate BullMQ queues:

```text
watermark-image
watermark-video
```

This prevents a long video from blocking image tasks.

---

# 9. Output Validation

## Images

Verify:

* Output decodes through `sharp`
* Width and height match input
* Output is non-empty
* Output checksum differs from input
* `meta.applied === true`
* Watermark position was detected
* Modification is concentrated around the reported watermark area
* No transparent or entirely black output
* File format matches declared MIME type

## Videos

Verify:

* FFprobe succeeds
* Duration is within tolerance
* Width and height are valid
* Video stream exists
* Output contains frames
* Audio is present when source contained audio
* Output checksum differs from input
* No unexpected 0-byte or truncated result
* Colour metadata is present
* Random frame samples decode successfully

The latest upstream release specifically added BT.709 limited-range colour metadata to improve output consistency and player compatibility. ([GitHub][5])

---

# 10. Persist Package Metadata

Save the following in `MediaTransform.parameters`:

```json
{
  "engine": "@pilio/gemini-watermark-remover",
  "engineVersion": "1.0.29",
  "inputKind": "video",
  "denoiseBackend": "allenk-fdncnn-browser-spike",
  "allowLowConfidence": false,
  "adaptiveAlpha": true
}
```

Save result metadata:

```json
{
  "status": "completed",
  "actualDenoiseBackend": "...",
  "decisionTier": "...",
  "applied": true,
  "skipReason": null,
  "watermarkPosition": {},
  "durationMs": 52341
}
```

This makes every output reproducible and auditable.

---

# 11. Retry and Cancellation

## Cancellation

For image jobs:

* Check cancellation before and after removal.

For video jobs:

* Store the active processing promise and child browser context.
* On cancellation:

  * Close the Playwright browser/context.
  * Delete partial output.
  * Release reservation.
  * Mark `CANCELLED`.

The upstream video function closes its browser in a `finally` block, but your worker must also place a maximum timeout around the call. ([GitHub][3])

## Retry

Retry only:

* Browser startup failures
* Temporary MinIO failures
* Worker interruption
* Transient file reads

Do not blindly retry:

* No watermark detected
* Unsupported format
* Low-confidence detection
* Corrupt source
* Attestation missing
* Output validation failure caused by the same deterministic input

---

# 12. API Contract

Browser request:

```json
{
  "operation": "remove_visible_watermark",
  "inputAssetId": "asset_123",
  "inputKind": "image",
  "qualityMode": "standard",
  "attestation": {
    "accepted": true,
    "policyVersion": "visible-watermark-removal-v1"
  }
}
```

The browser must not select the processing package or internal options.

Server-generated job input:

```json
{
  "engine": "pilio-gemini-watermark-remover",
  "engineVersion": "1.0.29",
  "inputAssetId": "asset_123",
  "inputKind": "image",
  "outputFormat": "png",
  "preset": "safe-standard",
  "attestation": {
    "accepted": true,
    "policyVersion": "visible-watermark-removal-v1",
    "acceptedAt": "2026-07-16T00:00:00.000Z",
    "clientIpHash": "..."
  }
}
```

---

# 13. UI Changes

The workflow should show:

```text
Upload
→ authorization confirmation
→ processing estimate
→ queue status
→ real removal
→ validation
→ before/after
→ download
```

When the package reports no removable watermark:

```text
No supported Gemini visible watermark was confidently detected.
Your original file was not modified, and no credits were charged.
```

When processing succeeds:

```text
The supported visible Gemini overlay was removed.
Invisible SynthID or other provenance information may remain.
```

The upstream package only targets Gemini’s visible bottom-right watermark and does not remove invisible or steganographic watermarking. ([GitHub][1])

---

# 14. Test Matrix

## Image fixtures

Test:

* 48×48 overlay
* 96×96 overlay
* Different Gemini output dimensions
* Light background
* Dark background
* Text under watermark
* JPEG
* PNG
* WebP
* No watermark
* Unsupported watermark
* Corrupt image

Assertions:

```text
meta.applied is correct
skipReason is correct
dimensions preserved
output differs only around expected area
output stored
credits settled or released correctly
```

## Video fixtures

Test:

* MP4 landscape
* MP4 portrait
* WebM
* MOV
* Video with audio
* Video without audio
* Low-confidence overlay
* Relocated overlay
* Short video
* Maximum supported duration
* Corrupt video
* Processing timeout
* Worker cancellation

The upstream project includes video regression coverage for landscape, portrait, scaled, relocated and low-contrast samples. ([GitHub][5])

---

# 15. CI Verification

Add:

```bash
pnpm --filter @iss/watermark-engine test
pnpm --filter @iss/worker-media test
pnpm typecheck
pnpm lint
pnpm build
```

Add a container smoke test:

```bash
docker compose run --rm worker-media \
  node dist/smoke/watermark-image.js
```

Add video smoke test:

```bash
docker compose run --rm worker-media \
  node dist/smoke/watermark-video.js
```

The smoke tests must process real committed fixtures and verify output checksums—not compare against a static mock result.

---

# Final Definition of Done

The integration is complete when:

* `@pilio/gemini-watermark-remover@1.0.29` performs every removal.
* No custom OpenCV, LaMa or unrelated AI remover is used.
* Image removal uses the package’s Node SDK.
* Video removal uses its video SDK and packaged browser engine.
* No mock provider is used in production.
* The output is derived from the user’s uploaded file.
* Image and video outputs are durable MinIO assets.
* Audio and video metadata are validated.
* Credits reserve, settle and release correctly.
* Cancellation terminates real processing.
* Retry does not double-charge.
* Package version and result metadata are persisted.
* Before/after comparison uses the actual input and actual result.
* Unsupported or undetected watermarks produce an honest failure—not fake success.
* The UI explains that invisible SynthID is not removed.

[1]: https://github.com/GargantuaX/gemini-watermark-remover "GitHub - GargantuaX/gemini-watermark-remover: A high-performance, 100% client-side tool for removing Gemini AI image & video watermarks. Built with pure JavaScript using mathematically precise Reverse Alpha Blending. / 基于 JavaScript 的纯浏览器端 Gemini AI 图像和视频无损去水印工具，使用数学精确的反向 Alpha 混合算法 · GitHub"
[2]: https://raw.githubusercontent.com/GargantuaX/gemini-watermark-remover/main/src/sdk/index.d.ts "raw.githubusercontent.com"
[3]: https://raw.githubusercontent.com/GargantuaX/gemini-watermark-remover/main/src/sdk/video.js "raw.githubusercontent.com"
[4]: https://raw.githubusercontent.com/GargantuaX/gemini-watermark-remover/main/src/sdk/video.d.ts "raw.githubusercontent.com"
[5]: https://raw.githubusercontent.com/GargantuaX/gemini-watermark-remover/main/CHANGELOG.md "raw.githubusercontent.com"
