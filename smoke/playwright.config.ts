import { defineConfig } from "@playwright/test";

/** Started by scripts/smoke.ts, which sets SMOKE_DIR to the temp copies of the fixtures. */
const dir = process.env.SMOKE_DIR ?? "";

export default defineConfig({
  testDir: ".",
  testMatch: ["kit.spec.ts", "pdf.spec.ts"],
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: `${dir}/report` }]] : "list",
  use: { viewport: { width: 1280, height: 800 } },
  projects: [
    { name: "next", use: { baseURL: "http://localhost:4310" } },
    { name: "vite", use: { baseURL: "http://localhost:4311" } },
  ],
  webServer: [
    { command: "pnpm exec next start -p 4310", cwd: `${dir}/next`, url: "http://localhost:4310", timeout: 120_000 },
    { command: "npx vite preview --port 4311 --strictPort", cwd: `${dir}/vite`, url: "http://localhost:4311", timeout: 120_000 },
  ],
});
