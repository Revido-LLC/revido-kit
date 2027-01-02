import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  // Names each test as it ends: a run that is stopped early still says what failed.
  reporter: 'list',
  // The site as it ships, so run `pnpm build` first. A dev server compiles a page on its first visit, which is too late for a test on a busy machine.
  use: { baseURL: 'http://localhost:3188', browserName: 'chromium' },
  webServer: [
    { command: 'node scripts/serve-out.mjs 3188', port: 3188, reuseExistingServer: !process.env.CI, timeout: 30000 },
    // Only for what React says in development and nowhere else (react-reports.spec.ts).
    { command: 'pnpm exec next dev --port 3187', port: 3187, reuseExistingServer: !process.env.CI, timeout: 30000, env: { STUDIO_PROXY: 'off' } },
  ],
});
