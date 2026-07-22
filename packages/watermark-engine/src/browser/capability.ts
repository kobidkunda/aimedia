/**
 * Detects whether the current browser can process local media without
 * recording APIs or canvas capture streams.
 */
export interface BrowserCapabilities {
  supported: boolean;
  image: boolean;
  video: boolean;
  codecs: {
    videoDecoderAvc: boolean;
    videoEncoderAvc: boolean;
  };
  reason?: string;
}

async function supportsConfig(
  supportFn: ((init: unknown) => Promise<{ supported?: boolean }>) | undefined,
  config: unknown,
): Promise<boolean> {
  if (!supportFn) return false;
  try {
    return Boolean((await supportFn(config)).supported);
  } catch {
    return false;
  }
}

export async function detectBrowserCapabilities(): Promise<BrowserCapabilities> {
  const g = globalThis as unknown as {
    OffscreenCanvas?: unknown;
    createImageBitmap?: unknown;
    VideoDecoder?: { isConfigSupported?: (init: unknown) => Promise<{ supported?: boolean }> };
    VideoEncoder?: { isConfigSupported?: (init: unknown) => Promise<{ supported?: boolean }> };
  };
  const image = typeof g.OffscreenCanvas === 'function' && typeof g.createImageBitmap === 'function';
  const videoDecoderAvc = await supportsConfig(g.VideoDecoder?.isConfigSupported, {
    codec: 'avc1.42001E',
    codedWidth: 1280,
    codedHeight: 720,
  });
  const videoEncoderAvc = await supportsConfig(g.VideoEncoder?.isConfigSupported, {
    codec: 'avc1.42001E',
    width: 1280,
    height: 720,
    bitrate: 8_000_000,
    framerate: 30,
    latencyMode: 'quality',
  });
  const video = typeof g.OffscreenCanvas === 'function' && videoDecoderAvc && videoEncoderAvc;

  const reasons: string[] = [];
  if (!image) reasons.push('Browser lacks OffscreenCanvas/createImageBitmap');
  if (!video) reasons.push('Browser lacks required WebCodecs AVC decode/encode support');

  return {
    supported: image,
    image,
    video,
    codecs: { videoDecoderAvc, videoEncoderAvc },
    reason: reasons.length ? reasons.join('; ') : undefined,
  };
}
