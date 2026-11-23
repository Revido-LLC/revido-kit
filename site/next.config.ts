import {readFileSync} from 'node:fs';
import type { NextConfig } from 'next';

// Local development has no /api/* routes of its own, so `next dev` rewrites
// the composer API and studio bundle to a tiny local edge proxy (127.0.0.1:3123,
// started by `pnpm dev` via scripts/studio-proxy.mjs), which forwards to the
// live builder — the same rate-limited public endpoint the site uses. The
// proxy rewrites Origin to the site origin because the builder allowlists it.
// Set STUDIO_ORIGIN to target a different deployment than kit.revido.co.
// Production builds return no rewrites; `output: 'export'` never sees these.
const studioOrigin = 'http://127.0.0.1:3123';

const proof = process.env.KIT_SITE_PUBLIC === '1'
  ? JSON.parse(readFileSync(new URL('./public/kit-release.json', import.meta.url), 'utf8')) as {
    version: string; docsHash: string;
  }
  : undefined;

const config: NextConfig = {
  env: {
    NEXT_PUBLIC_KIT_VERIFIED_VERSION: proof?.version ?? '',
    NEXT_PUBLIC_KIT_DOCS_HASH: proof?.docsHash ?? '',
  },
  output: 'export',
  transpilePackages: ['@revido-llc/kit'],
  images: { unoptimized: true },
  devIndicators: false,
  allowedDevOrigins: ['127.0.0.1'],
  experimental: { agentUpgrade: 'security' },
  async rewrites() {
    if (process.env.NODE_ENV !== 'development' || process.env.STUDIO_PROXY === 'off') return [];
    return [
      { source: '/api/:path*', destination: `${studioOrigin}/api/:path*` },
      { source: '/studio-assets/:path*', destination: `${studioOrigin}/studio-assets/:path*` },
    ];
  },
};
export default config;
