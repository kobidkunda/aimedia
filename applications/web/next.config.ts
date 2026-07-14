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
      "style-src 'self' 'unsafe-inline'",
      // Allow images from self and object storage
      "img-src 'self' data: blob: http://localhost:9000 http://127.0.0.1:9000",
      // Allow media from self and mock provider + object storage
      "media-src 'self' blob: http://localhost:4000 http://127.0.0.1:4000 http://localhost:9000 http://127.0.0.1:9000",
      // Object storage direct PUT uploads
      "connect-src 'self' http://localhost:9000 http://127.0.0.1:9000 ws://localhost:3000 ws://127.0.0.1:3000",
      "font-src 'self' data:",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  output: 'standalone',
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
