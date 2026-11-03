import type { NextConfig } from 'next';
const config: NextConfig = { output: 'export', transpilePackages: ['@revido-llc/kit'], images: { unoptimized: true } };
export default config;
