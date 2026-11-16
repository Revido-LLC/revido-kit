import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./e2e',use:{baseURL:'http://localhost:3187',browserName:'chromium'},webServer:{command:'pnpm exec next dev --port 3187',port:3187,reuseExistingServer:!process.env.CI,timeout:30000,env:{STUDIO_PROXY:'off'}}});
