import type { NextConfig } from 'next';

const backend = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

const nextConfig: NextConfig = {
  // Bake the API address in at build time, so server code uses the same value as the
  // rewrites below (on Netlify, netlify.toml variables exist only during the build).
  env: { BACKEND_URL: backend },
  // The browser only talks to Next.js; these paths are proxied to Laravel so the
  // dashboard's session cookies stay on the same origin (Sanctum SPA auth).
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/sanctum/:path*', destination: `${backend}/sanctum/:path*` },
      { source: '/uploads/:path*', destination: `${backend}/uploads/:path*` },
    ];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
      ],
    }];
  },
  images: { unoptimized: true },
  outputFileTracingRoot: __dirname,
  poweredByHeader: false,
};

export default nextConfig;
