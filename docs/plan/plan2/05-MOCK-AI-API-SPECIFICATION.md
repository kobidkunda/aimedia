# Mock AI API Specification

## 1. Purpose

The mock provider simulates provider behavior, not platform behavior. The platform still performs real authentication, authorization, moderation, queueing, billing, storage, asset creation, notifications, and auditing.

## 2. Integration rule

- Browser -> `POST /api/jobs`.
- Platform/worker -> internal provider adapter -> mock provider.
- Never Browser -> mock provider.

## 3. Capabilities

| Capability | Input | Deterministic output |
|---|---|---|
| `text_to_image` | prompt, negative prompt, dimensions/aspect, count, seed, style, format | one or more valid images |
| `image_to_image` | source URL/object token, prompt, strength, seed | image derivative |
| `background_remove` | source image, refinement options | transparent PNG |
| `remove_visible_watermark` | source image, optional mask/regions | cleaned image fixture |
| `inpaint` | source, mask, prompt | edited image |
| `upscale` | source, factor/options | larger image fixture |
| `text_to_video` | prompt, duration, aspect, seed | valid MP4 fixture |
| `image_to_video` | source image, prompt, duration | valid MP4 fixture |
| `text_to_speech` (later) | text, voice, format | valid audio fixture |
| `music_generate` (later) | prompt/mood/duration | valid audio fixture |

## 4. Recommended internal contract

`POST /v1/platform/generations`

```json
{
  "request_id": "job-or-attempt-id",
  "capability": "background_remove",
  "model": "mock-bg-v1",
  "prompt": "",
  "inputs": [{"url": "short-lived-internal-url", "mime_type": "image/png"}],
  "parameters": {"seed": 42, "output_format": "png"},
  "test_mode": null
}
```

Success:

```json
{
  "provider_request_id": "mock_req_...",
  "status": "succeeded",
  "model": "mock-bg-v1",
  "usage": {"units": 1},
  "outputs": [
    {
      "url": "http://mock-openai:4000/fixtures/...",
      "mime_type": "image/png",
      "width": 1024,
      "height": 1024,
      "sha256": "optional-provider-hash"
    }
  ]
}
```

Failure:

```json
{
  "error": {
    "code": "rate_limited",
    "message": "Mock provider rate limit",
    "retryable": true,
    "provider_request_id": "mock_req_..."
  }
}
```

## 5. Determinism

Fixture selection is a hash of normalized capability, model, prompt, source checksum, parameters, and seed. Identical requests return identical fixture bytes and metadata unless a test failure mode is requested.

## 6. Failure simulation

Test/dev-only controls:

- latency and staged progress;
- HTTP 400 validation;
- HTTP 401 internal-token failure;
- HTTP 429 rate limit with retry-after;
- HTTP 500/503;
- timeout/network reset;
- malformed JSON;
- empty output array;
- wrong MIME or corrupt media;
- oversized output;
- duplicate callback/provider request ID.

These controls must not be user-settable in production.

## 7. Security

- Internal network and internal bearer/HMAC token.
- Fixture URLs internal or short-lived signed.
- No customer provider credentials.
- Request/response logging redacts prompts if configured and never logs internal tokens.
- Strict outbound policy in generation worker.

## 8. Contract tests

Shared schemas must prove:

- adapter request mapping;
- success parsing per capability;
- retry classification;
- timeout behavior;
- corrupt/invalid media rejection by ingestion;
- deterministic fixture mapping;
- provider request ID propagation;
- no output becomes a user asset until stored and validated.
