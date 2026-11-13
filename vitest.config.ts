import { defineConfig } from "vitest/config";

export default defineConfig({
  // Test the source even when a prior local compilation left sibling .js files.
  resolve: { extensions: [".ts", ".tsx", ".mts", ".js", ".mjs", ".json"] },
  esbuild: { jsx: "automatic" },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
    // Component tests share workers and can exceed 5 s under machine load.
    // Use the same bound locally and in CI so both gates measure the same behavior.
    testTimeout: 20_000,
  },
});
