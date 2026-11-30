import { defineConfig } from "@playwright/test";
const port = Number(process.env.HEEDBOX_E2E_PORT ?? 4327);
export default defineConfig({
  testDir: ".", testMatch: ["chat-actions.spec.ts", "composer-placement.spec.ts", "decision-sheet.spec.ts", "description-list.spec.ts", "document-link.spec.ts", "geometry.spec.ts", "layers.spec.ts", "outline-contrast.spec.ts", "peek-focus.spec.ts", "touch-target.spec.ts", "action-row.spec.ts", "data-table.spec.ts", "page-bar.spec.ts", "drawer-outside-press.spec.ts", "search-trigger.spec.ts", "data-table-sticky.spec.ts", "contrast-audit.spec.ts"], workers: 2,
  use: { baseURL: `http://127.0.0.1:${port}`, reducedMotion: "reduce" },
  reporter: "list",
  webServer: { command: "node server.mjs", cwd: import.meta.dirname, url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
