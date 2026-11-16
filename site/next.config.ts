import type { NextConfig } from 'next';
const config: NextConfig = {
  output: 'export',
  transpilePackages: ['@revido-llc/kit'],
  images: { unoptimized: true },
  allowedDevOrigins: ['127.0.0.1'],
  experimental: { agentUpgrade: 'security' },
};
export default config;
