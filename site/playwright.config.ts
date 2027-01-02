import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  // Names each test as it ends: a run that is stopped early still says what failed.
  reporter: 'list',
  use: { baseURL: 'http://localhost:3187', browserName: 'chromium' },
  webServer: [
    { command: 'pnpm exec next dev --port 3187', port: 3187, reuseExistingServer: !process.env.CI, timeout: 30000, env: { STUDIO_PROXY: 'off' } },
    // The production export, for checks that scan many pages (needs `pnpm build` first; CI builds before the e2e run).
    { command: 'node scripts/serve-out.mjs 3188', port: 3188, reuseExistingServer: !process.env.CI, timeout: 30000 },
  ],
});
