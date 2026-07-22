import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATIC_DIR = path.join(__dirname, '..', 'static');

function ensurePlaceholderAudio(): void {
  const mp3Path = path.join(STATIC_DIR, 'placeholder-audio.mp3');
  const wavPath = path.join(STATIC_DIR, 'placeholder-audio.wav');

  if (!fs.existsSync(mp3Path)) {
    const mp3Base64 = 'SUQzBAAAAAAAAFRYWFgAAAASAAADbW9ja19hdWRpb19zZWVkAD//+MYxAAAAANIAAAAAExBTUUzLjk5ciIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAA';
    fs.writeFileSync(mp3Path, Buffer.from(mp3Base64, 'base64'));
  }

  if (!fs.existsSync(wavPath)) {
    const sampleRate = 8000;
    const numChannels = 1;
    const bitsPerSample = 16;
    const numSamples = sampleRate;
    const dataSize = numSamples * numChannels * (bitsPerSample / 8);
    const buffer = Buffer.alloc(44 + dataSize);
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(36 + dataSize, 4);
    buffer.write('WAVE', 8);
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16);
    buffer.writeUInt16LE(1, 20);
    buffer.writeUInt16LE(numChannels, 22);
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28);
    buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), 32);
    buffer.writeUInt16LE(bitsPerSample, 34);
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataSize, 40);
    fs.writeFileSync(wavPath, buffer);
  }
}

const PORT = parseInt(process.env.MOCK_OPENAI_PORT || '4000', 10);
const HOST = process.env.MOCK_OPENAI_HOST || '0.0.0.0';

// Internal auth token for platform-to-platform calls
const INTERNAL_TOKEN = process.env.AUTHORIZATION_CONTEXT_SECRET ?? '';

function checkAuth(req: http.IncomingMessage): boolean {
  const auth = req.headers['authorization'];
  const apiKey = req.headers['x-api-key'] as string | undefined;
  if (auth && (auth.startsWith('Bearer ') || auth.startsWith('Basic '))) return true;
  if (apiKey && apiKey.trim()) return true;
  if (INTERNAL_TOKEN && auth === `Bearer ${INTERNAL_TOKEN}`) return true;
  return false;
}

function jsonResponse(res: http.ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function getBaseUrl(req: http.IncomingMessage): string {
  const proto = req.headers['x-forwarded-proto'] ?? 'http';
  const host = req.headers.host ?? `${HOST}:${PORT}`;
  return `${proto}://${host}`;
}

const server = http.createServer((req, res) => {
  // CORS headers
  const origin = req.headers['origin'];
  res.setHeader('Access-Control-Allow-Origin', origin ?? '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = (req.url ?? '').split('?')[0];
  if (!url) return jsonResponse(res, 400, { error: 'Bad request' });

  // Health & readiness (unauthenticated)
  if ((url === '/health' || url === '/healthz' || url === '/ready') && req.method === 'GET') {
    return jsonResponse(res, 200, { status: 'ok', service: 'mock-openai', ts: new Date().toISOString() });
  }

  // Static asset server (unauthenticated)
  if (url.startsWith('/static/')) {
    const safeFilename = path.basename(url.replace('/static/', ''));
    const filePath = path.join(STATIC_DIR, safeFilename);

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        return jsonResponse(res, 404, { error: 'File not found' });
      }
      let contentType = 'application/octet-stream';
      if (safeFilename.endsWith('.png')) contentType = 'image/png';
      else if (safeFilename.endsWith('.mp4')) contentType = 'video/mp4';
      else if (safeFilename.endsWith('.webp')) contentType = 'image/webp';
      else if (safeFilename.endsWith('.mp3')) contentType = 'audio/mpeg';
      else if (safeFilename.endsWith('.wav')) contentType = 'audio/wav';

      res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': stats.size });
      fs.createReadStream(filePath).pipe(res);
    });
    return;
  }

  // Auth gate for all API endpoints
  if (!checkAuth(req)) {
    return jsonResponse(res, 401, {
      error: {
        message: 'You must provide an API key in the Authorization or X-API-Key header.',
        type: 'invalid_request_error',
        code: 'invalid_api_key',
      },
    });
  }

  // Model catalog
  if ((url === '/models' || url === '/v1/models') && req.method === 'GET') {
    return jsonResponse(res, 200, {
      object: 'list',
      data: [
        { id: 'gpt-4o-mini', object: 'model', created: 1677858242, owned_by: 'mock', capabilities: ['text'] },
        { id: 'dall-e-3', object: 'model', created: 1677858242, owned_by: 'mock', capabilities: ['text_to_image'] },
        { id: 'mock-video-model', object: 'model', created: 1677858242, owned_by: 'mock', capabilities: ['text_to_video'] },
        { id: 'mock-audio-model', object: 'model', created: 1677858242, owned_by: 'mock', capabilities: ['text_to_audio'] },
        { id: 'mock-bg-remove', object: 'model', created: 1677858242, owned_by: 'mock', capabilities: ['background_remove'] },
        { id: 'mock-watermark-remove', object: 'model', created: 1677858242, owned_by: 'mock', capabilities: ['remove_visible_watermark'] },
      ],
    });
  }

  // Collect body for POST endpoints
  const chunks: Buffer[] = [];
  req.on('data', (chunk: Buffer) => { chunks.push(chunk); });
  req.on('end', () => {
    let body: Record<string, unknown> = {};
    try {
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (raw) body = JSON.parse(raw) as Record<string, unknown>;
    } catch { /* ignored */ }

    const model = (body.model as string) ?? '';
    const capability = (body.capability as string) ?? '';
    const forceError = (body.force_error as string) ?? '';

    // Deterministic test failure injection
    if (forceError === 'provider_error') {
      return jsonResponse(res, 500, { error: { message: 'Injected provider error for testing', code: 'mock_error' } });
    }
    if (forceError === 'timeout') {
      setTimeout(() => jsonResponse(res, 504, { error: { message: 'Mock timeout', code: 'timeout' } }), 60_000);
      return;
    }

    const self = getBaseUrl(req);

    // POST /images/generations — text-to-image
    if ((url === '/images/generations' || url === '/v1/images/generations') && req.method === 'POST') {
      return jsonResponse(res, 200, {
        created: Math.floor(Date.now() / 1000),
        model: model || 'dall-e-3',
        data: [{ url: `${self}/static/mario_PNG125.png`, revised_prompt: body.prompt ?? '' }],
      });
    }

    // POST /images/edits or /images/background-remove — background removal
    if ((url === '/images/edits' || url === '/v1/images/edits' || url === '/images/background-remove' || url === '/v1/images/background-remove') && req.method === 'POST') {
      return jsonResponse(res, 200, {
        created: Math.floor(Date.now() / 1000),
        model: model || 'mock-bg-remove',
        capability: 'background_remove',
        data: [{ url: `${self}/static/mario_PNG125.png`, format: 'png' }],
      });
    }

    // POST /images/watermark-remove — visible watermark removal (requires attestation)
    if ((url === '/images/watermark-remove' || url === '/v1/images/watermark-remove') && req.method === 'POST') {
      const attestation = body.attestation_accepted as boolean | undefined;
      if (!attestation) {
        return jsonResponse(res, 422, {
          error: {
            message: 'attestation_accepted is required for watermark removal operations',
            code: 'attestation_required',
          },
        });
      }
      // Respond with the same media kind as the source: video input -> MP4 fixture,
      // image input -> transparent PNG fixture. The adapter passes the source kind.
      const inputKind = (body.inputKind as string | undefined) ?? '';
      const isVideo = inputKind === 'video' || (body.input_image as string | undefined)?.includes('video') === true;
      const fixture = isVideo ? `${self}/static/product-video.mp4` : `${self}/static/mario_PNG125.png`;
      return jsonResponse(res, 200, {
        created: Math.floor(Date.now() / 1000),
        model: model || 'mock-watermark-remove',
        capability: 'remove_visible_watermark',
        kind: isVideo ? 'video' : 'image',
        data: [{ url: fixture }],
      });
    }

    // POST /chat/completions — text / video generation
    if ((url === '/chat/completions' || url === '/v1/chat/completions') && req.method === 'POST') {
      if (model === 'mock-audio-model' || capability === 'text_to_audio') {
        const params = (body.parameters as Record<string, unknown> | undefined) || {};
        const format = (params.format as string | undefined) ?? 'mp3';
        const fileExt = format.toLowerCase() === 'wav' ? 'wav' : 'mp3';
        return jsonResponse(res, 200, {
          id: `chatcmpl-${Date.now()}`,
          object: 'chat.completion',
          created: Math.floor(Date.now() / 1000),
          model: model || 'mock-audio-model',
          data: [{ url: `${self}/static/placeholder-audio.${fileExt}` }],
        });
      }
      if (model === 'mock-video-model' || capability === 'text_to_video') {
        return jsonResponse(res, 200, {
          id: `chatcmpl-${Date.now()}`,
          object: 'chat.completion',
          created: Math.floor(Date.now() / 1000),
          model: model || 'mock-video-model',
          data: [{ url: `${self}/static/product-video.mp4` }],
        });
      }
      return jsonResponse(res, 200, {
        id: `chatcmpl-${Date.now()}`,
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: model || 'gpt-4o-mini',
        choices: [
          {
            index: 0,
            message: { role: 'assistant', content: 'Mock AI response. Replace with real provider in production.' },
            finish_reason: 'stop',
          },
        ],
      });
    }

    // Generic capability dispatch (used by ISS platform adapter)
    if (url === '/generate' && req.method === 'POST') {
      if (capability === 'text_to_audio') {
        const params = (body.parameters as Record<string, unknown> | undefined) || {};
        const format = (params.format as string | undefined) ?? 'mp3';
        const fileExt = format.toLowerCase() === 'wav' ? 'wav' : 'mp3';
        return jsonResponse(res, 200, {
          created: Math.floor(Date.now() / 1000),
          capability,
          data: [{ url: `${self}/static/placeholder-audio.${fileExt}` }],
        });
      }
      if (capability === 'background_remove') {
        return jsonResponse(res, 200, {
          created: Math.floor(Date.now() / 1000),
          capability,
          data: [{ url: `${self}/static/mario_PNG125.png` }],
        });
      }
      if (capability === 'remove_visible_watermark') {
        const attestation = body.attestation_accepted as boolean | undefined;
        if (!attestation) {
          return jsonResponse(res, 422, { error: { message: 'attestation_accepted is required', code: 'attestation_required' } });
        }
        return jsonResponse(res, 200, {
          created: Math.floor(Date.now() / 1000),
          capability,
          data: [{ url: `${self}/static/mario_PNG125.png` }],
        });
      }
      if (capability === 'text_to_video') {
        return jsonResponse(res, 200, {
          created: Math.floor(Date.now() / 1000),
          capability,
          data: [{ url: `${self}/static/product-video.mp4` }],
        });
      }
      // Default: image generation
      return jsonResponse(res, 200, {
        created: Math.floor(Date.now() / 1000),
        capability: capability || 'text_to_image',
        data: [{ url: `${self}/static/mario_PNG125.png` }],
      });
    }

    return jsonResponse(res, 404, { error: { message: `Route not found: ${req.method} ${url}`, code: 'not_found' } });
  });
});

ensurePlaceholderAudio();
server.listen(PORT, HOST, () => {
  console.log(`Mock OpenAI service running on http://${HOST}:${PORT}`);
});
