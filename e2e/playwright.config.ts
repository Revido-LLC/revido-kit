import { defineConfig } from "@playwright/test";
const port = Number(process.env.HEEDBOX_E2E_PORT ?? 4327);
export default defineConfig({
  testDir: ".", testMatch: ["card-padding.spec.ts", "chart-colour.spec.ts", "chat-actions.spec.ts", "composer-placement.spec.ts", "decision-sheet.spec.ts", "description-list.spec.ts", "document-link.spec.ts", "drawer-breadcrumb.spec.ts", "drawer-overlay-scroll.spec.ts", "drawer-hydration.spec.ts", "field-contrast.spec.ts", "field-format.spec.ts", "field-parts.spec.ts", "geometry.spec.ts", "layers.spec.ts", "map-area.spec.ts", "map.spec.ts", "notice-strong.spec.ts", "outline-contrast.spec.ts", "overlay-motion.spec.ts", "overlay-placement.spec.ts", "peek-focus.spec.ts", "select-dismiss.spec.ts", "setup-checklist.spec.ts", "tabs-hydration.spec.ts", "tooltip-link.spec.ts", "touch-target.spec.ts"], workers: 2,
  use: { baseURL: `http://127.0.0.1:${port}`, reducedMotion: "reduce" },
  reporter: "list",
  webServer: { command: "node server.mjs", cwd: import.meta.dirname, url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
