# Client-Side Watermark Video Removal Design

## Goal

Move visible Gemini watermark removal for videos from the server-side media
worker to the user's browser. The normal flow must not require a GPU,
Playwright, FFmpeg, `MediaRecorder`, or `canvas.captureStream()`.

The supported output is MP4. The system must preserve display dimensions,
source timing, and original encoded audio packets when the input audio codec is
compatible with MP4. The original uploaded asset remains unchanged, and the
browser-created derivative is saved through the existing signed clean-upload
flow.

## Non-goals

- Byte-identical video output. Altering pixels requires video re-encoding.
- A server-side fallback for unsupported browsers or codecs.
- Silent conversion to WebM, a fixed frame rate, lower resolution, or missing
  audio.
- Removing invisible provenance or content credentials.

## Current Problem

`packages/watermark-engine/src/browser/video.ts` uses an HTML video element,
canvas drawing, `canvas.captureStream(30)`, and `MediaRecorder` with a fixed
2.5 Mbps output. This forces a WebM output, changes frame cadence to 30 FPS,
and has no dependable audio-preservation guarantee.

`WatermarkWorkflow.tsx` currently routes video requests to `/api/jobs`, which
requires the server-side media worker. That worker path is unsuitable for an
environment without a GPU and is outside the desired client-only architecture.

The clean-upload route accepts only WebM for video outputs, so it cannot persist
the required browser-created MP4 derivative.

## Chosen Architecture

Use `mediabunny` as a direct dependency of `@iss/watermark-engine`, imported
only from its browser entry point.

For an uploaded MP4, WebM, or MOV:

1. Construct a Mediabunny `Input` from the local file bytes.
2. Inspect the primary video and audio tracks before processing.
3. Require browser WebCodecs video decode support for the exact input track and
   AVC/H.264 encode support for the source display size.
4. Create an MP4 `Output` backed by a `BufferTarget`.
5. Configure a `Conversion` with a video `process` callback. The callback draws
   each decoded sample at its original display dimensions, runs the existing
   visible-watermark removal algorithm, and returns the processed canvas.
6. Do not set `frameRate`; Mediabunny then keeps the source timing, including
   variable frame rate timing where present.
7. Do not set audio processing or force audio transcoding. Mediabunny uses its
   encoded-packet fast path only when the original audio codec is valid in MP4.
8. If an input has audio and it cannot be copied as original MP4-compatible
   packets, reject the export with a specific error. Do not drop or re-encode
   audio.
9. Upload the MP4 bytes to the existing signed clean-upload flow and create the
   usual derivative asset, version, lineage, and audit log.

## Quality Contract

Before a browser result can be uploaded:

- Output MIME type is `video/mp4`.
- Output is non-empty and within configured upload limits.
- Display width and height equal the input display width and height.
- Source frame timing is not normalized by this application.
- At least one watermark-region frame changed when removal reports success.
- Output is not blank or transparent.
- When input audio exists, audio packet copy completed; otherwise export fails.

The client records video metadata and audio-copy status in the browser result
metrics. The API validates schema, MIME type, byte size, and the signed upload
receipt; it does not trust client-reported media internals as proof of
transcoding quality.

## Compatibility and Failure Handling

The browser path is available only when:

- `VideoDecoder` and `VideoEncoder` are available.
- Mediabunny can decode the actual source video track.
- Browser AVC/H.264 encoding is available for the source dimensions.
- The primary audio codec, when present, can be contained in MP4 and copied.

Unsupported input codecs, missing WebCodecs, missing AVC encode capability,
unsupported audio, aborted conversion, corrupt files, and output validation
failures display a specific error and leave the source asset unchanged.

## Code Changes

- Add `mediabunny` as a direct dependency of `packages/watermark-engine`.
- Replace `src/browser/video.ts` with a Mediabunny/WebCodecs MP4 converter.
- Replace MediaRecorder-oriented capability detection with exact WebCodecs and
  source-track preflight checks.
- Route videos in `WatermarkWorkflow.tsx` through the browser converter and the
  existing clean-upload persistence flow.
- Extend clean-upload to accept `video/mp4` and persist `.mp4`.
- Update the browser result contract with auditable video metadata needed by
  the client path.
- Remove obsolete worker-routing language from `applications/web/AGENTS.md`.
- Keep worker-media code intact for unrelated media jobs; it is no longer the
  normal visible-watermark video path.

## Verification

- Unit test capability and profile selection with mocked WebCodecs support.
- Unit test that the browser path contains no `MediaRecorder` or
  `captureStream` dependency.
- Unit test clean-upload accepts MP4 and records video lineage.
- Typecheck and package-specific tests.
- Run the web app and execute a Chromium smoke test against an MP4 fixture when
  WebCodecs are enabled. Assert MP4 output, matching dimensions, matching
  frame-rate/timing metadata where the fixture is constant-frame-rate, and
  preserved audio packet count.
- Run the repository-required lint, typecheck, test, build, and
  `graphify update .` after implementation.

## Security and Privacy

All pixel processing occurs locally. Only the original source upload and the
completed derivative upload use object storage. Signed upload receipts remain
short-lived and scoped to the source asset and authenticated user. The existing
ownership attestation and audit log remain required.
