import { defineConfig, devices } from "@playwright/test";
const port = Number(process.env.HEEDBOX_E2E_PORT ?? 4327);
export default defineConfig({
  testDir: ".", testMatch: "*.spec.ts", workers: 2,
  use: { baseURL: `http://127.0.0.1:${port}`, reducedMotion: "reduce" },
  reporter: "list",
  projects: [
    { name: "chromium" },
    // A press around hydration is delivered differently by each engine, so these run on an iPhone's too.
    { name: "webkit-iphone", testMatch: "tabs-hydration.spec.ts", use: devices["iPhone 15"] },
  ],
  webServer: { command: "node server.mjs", cwd: import.meta.dirname, url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
