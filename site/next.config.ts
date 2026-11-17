import type { NextConfig } from 'next';
const config: NextConfig = {
  output: 'export',
  transpilePackages: ['@revido-llc/kit'],
  images: { unoptimized: true },
  devIndicators: false,
  allowedDevOrigins: ['127.0.0.1'],
  experimental: { agentUpgrade: 'security' },
};
export default config;
