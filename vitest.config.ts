import { defineConfig } from "vitest/config";

export default defineConfig({
  // Test the source even when a prior local compilation left sibling .js files.
  resolve: { extensions: [".ts", ".tsx", ".mts", ".js", ".mjs", ".json"] },
  esbuild: { jsx: "automatic" },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
