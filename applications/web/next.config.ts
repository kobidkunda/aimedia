import type { NextConfig } from 'next';

const securityHeaders = [
  // P2-005: Production security headers
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      // Next.js requires 'unsafe-inline' for styles; restrict scripts tightly
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      // A single style-src directive. Browsers only honor the FIRST matching
      // directive, so a duplicate here silently drops the font host below.
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      // Allow images from self and object storage
      "img-src 'self' data: blob: http://localhost:9000 http://127.0.0.1:9000 http://192.168.88.86:9000",
      // Allow media from self and mock provider + object storage
      "media-src 'self' blob: http://localhost:4000 http://127.0.0.1:4000 http://localhost:9000 http://127.0.0.1:9000 http://192.168.88.86:9000",
      // Object storage direct PUT uploads
      "connect-src 'self' http://localhost:9000 http://127.0.0.1:9000 http://192.168.88.86:9000 ws://localhost:3000 ws://127.0.0.1:3000 ws://192.168.88.86:3000",
      // Inter (and other webfonts) are pulled from Google Fonts via the
      // styles.css @import; allow the stylesheet + font binaries.
      "font-src 'self' data: https://fonts.gstatic.com",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  output: 'standalone',
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  // The watermark engine (real @pilio lib + playwright/chromium) runs only in
  // the media worker. Keep it out of the Next.js server bundle so its native
  // and CDP dependencies (chromium-bidi) are required at runtime, not bundled.
  serverExternalPackages: [
    // sharp ships platform-specific native binaries. When Next bundles it into
    // the server build, its internal `@img/sharp-libvips-dev` alias fails to
    // resolve and the whole server throws at runtime (and at build). Keep it
    // external so it is require()'d from node_modules at runtime, where the
    // platform libvips resolves correctly.
    'sharp',
    '@img/sharp-linux-arm64',
    '@img/sharp-libvips-linux-arm64',
    // @iss/media imports sharp (and the watermark engine) at module load. If it
    // is bundled into the Next server, sharp is bundled too and fails to
    // load. Keep the whole package external so it is required from
    // node_modules at runtime, where sharp resolves correctly.
    '@iss/media',
    '@iss/auth',
    '@iss/queue',
    'bullmq',
    '@iss/watermark-engine',
    '@iss/watermark-engine/image',
    '@pilio/gemini-watermark-remover',
    'playwright',
    'playwright-core',
  ],
  webpack: (config, { isServer }) => {
    // serverExternalPackages only externalizes node_modules deps, not
    // monorepo workspace packages. @iss/media is a workspace package
    // that imports sharp (and the watermark engine) at module load, so
    // Next bundles it into the server and sharp's native libvips
    // fails to resolve. Externalize it (and sharp) here so they are
    // require()'d from node_modules at runtime, where sharp loads.
    // Keep browser builds free of Node-only dependencies while making every
    // server compiler, including `next dev`, load this media stack at runtime.
    if (isServer) {
      for (const mod of ['@iss/watermark-engine', '@iss/watermark-engine/image', '@iss/media', '@iss/auth', '@iss/queue', 'bullmq', 'sharp']) {
        config.externals.push(mod);
      }
    }
    return config;
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
