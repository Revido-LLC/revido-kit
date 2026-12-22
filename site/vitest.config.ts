import { defineConfig } from 'vitest/config';
// Same limits as the Kit's own suite: shared CI runners are several times slower, local runs keep the default.
export default defineConfig({test:{include:['src/**/*.test.ts'],testTimeout:process.env.CI?20_000:5_000}});
