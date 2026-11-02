import { defineConfig } from "vitest/config";

export default defineConfig({
  // Test the source even when a prior local compilation left sibling .js files.
  resolve: { extensions: [".ts", ".tsx", ".mts", ".js", ".mjs", ".json"] },
  esbuild: { jsx: "automatic" },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
    // Shared CI runners render the jsdom component tests several times slower
    // than a laptop; the 5 s default timed out a FilterBar test that passes in
    // about a second locally. Local runs keep the default so slow tests surface.
    testTimeout: process.env.CI ? 20_000 : 5_000,
  },
});
