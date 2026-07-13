import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATIC_DIR = path.join(__dirname, '..', 'static');

const PORT = parseInt(process.env.MOCK_OPENAI_PORT || '4000', 10);
const HOST = process.env.MOCK_OPENAI_HOST || '127.0.0.1';

function checkAuth(req: http.IncomingMessage): boolean {
  const auth = req.headers['authorization'];
  const apiKey = req.headers['x-api-key'];
  if (auth && (auth.startsWith('Bearer ') || auth.startsWith('Basic '))) {
    return true;
  }
  if (apiKey) {
    return true;
  }
  return false;
}

const server = http.createServer((req, res) => {
  const origin = req.headers['origin'];
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url || '';

  // 1. Static asset server
  if (url.startsWith('/static/')) {
    const filename = url.replace('/static/', '');
    const safeFilename = path.basename(filename);
    const filePath = path.join(STATIC_DIR, safeFilename);

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'File not found' }));
        return;
      }

      let contentType = 'application/octet-stream';
      if (safeFilename.endsWith('.png')) {
        contentType = 'image/png';
      } else if (safeFilename.endsWith('.mp4')) {
        contentType = 'video/mp4';
      }

      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stats.size,
      });

      const readStream = fs.createReadStream(filePath);
      readStream.pipe(res);
    });
    return;
  }

  // Enforce OpenAI API Key Authentication for API endpoints
  if (!checkAuth(req)) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        error: {
          message: 'You must provide an API key in the Authorization or X-API-Key header.',
          type: 'invalid_request_error',
          code: 'invalid_api_key',
        },
      }),
    );
    return;
  }

  // 2. Health check endpoint GET /models
  if (url === '/models' || url === '/v1/models') {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          object: 'list',
          data: [
            { id: 'gpt-4o-mini', object: 'model', created: 1677858242, owned_by: 'openai' },
            { id: 'dall-e-3', object: 'model', created: 1677858242, owned_by: 'openai' },
            { id: 'mock-video-model', object: 'model', created: 1677858242, owned_by: 'openai' },
          ],
        }),
      );
      return;
    }
  }

  // Helper to parse req body
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });

  req.on('end', () => {
    let reqModel = '';
    try {
      if (body) {
        const parsed = JSON.parse(body);
        reqModel = parsed.model || '';
      }
    } catch {
      // Ignored
    }

    // 3. POST /chat/completions
    if (url === '/chat/completions' || url === '/v1/chat/completions') {
      if (req.method === 'POST') {
        const reqHost = req.headers.host || `${HOST}:${PORT}`;
        const baseUrl = `http://${reqHost}`;

        res.writeHead(200, { 'Content-Type': 'application/json' });

        if (reqModel === 'gpt-4o-mini') {
          res.end(
            JSON.stringify({
              id: 'chatcmpl-mock',
              object: 'chat.completion',
              created: Math.floor(Date.now() / 1000),
              model: 'gpt-4o-mini',
              choices: [
                {
                  index: 0,
                  message: {
                    role: 'assistant',
                    content: 'This is a mockup response text from OpenAI.',
                  },
                  finish_reason: 'stop',
                },
              ],
            }),
          );
        } else {
          // Video generation
          res.end(
            JSON.stringify({
              id: 'chatcmpl-mock',
              object: 'chat.completion',
              created: Math.floor(Date.now() / 1000),
              model: reqModel || 'mock-video-model',
              data: [
                {
                  url: `${baseUrl}/static/ecowipe-hard-paper-napkins-70-pieces-4ac415fc-7f2e-49ec-b241-942df98d7f63-product-video.mp4`,
                },
              ],
            }),
          );
        }
        return;
      }
    }

    // 4. POST /images/generations
    if (url === '/images/generations' || url === '/v1/images/generations') {
      if (req.method === 'POST') {
        const reqHost = req.headers.host || `${HOST}:${PORT}`;
        const baseUrl = `http://${reqHost}`;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            created: Math.floor(Date.now() / 1000),
            data: [
              {
                url: `${baseUrl}/static/mario_PNG125.png`,
              },
            ],
          }),
        );
        return;
      }
    }

    // Default route
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: { message: `Route not found: ${req.method} ${url}` } }));
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Mock OpenAI service running on http://${HOST}:${PORT}`);
});
