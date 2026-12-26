import { expect, test, type Page } from "./test";

/**
 * A layer opened from a menu item cannot give focus back to that item: it is gone. Focus goes to the menu's button
 * instead, or a keyboard or screen-reader user starts again at the top of the page.
 */
const LAYERS = ["sheet", "bottom sheet", "panel", "dialog", "peek"];

const press = {
  mouse: async (page: Page, layer: string) => {
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: `Menu ${layer}`, exact: true }).click();
  },
  touch: async (page: Page, layer: string) => {
    await page.getByRole("button", { name: "More actions" }).tap();
    await page.getByRole("menuitem", { name: `Menu ${layer}`, exact: true }).tap();
  },
  keyboard: async (page: Page, layer: string) => {
    await page.getByRole("button", { name: "More actions" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem").first()).toBeFocused();
    for (let step = 0; step < LAYERS.indexOf(layer); step++) await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
  },
};

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  for (const [input, open] of Object.entries(press)) {
    test.describe(`${input}, motion ${reducedMotion}`, () => {
      test.use({ hasTouch: input === "touch", isMobile: input === "touch", contextOptions: { reducedMotion }, viewport: { width: 390, height: 844 } });
      for (const layer of LAYERS) {
        test(`closing a ${layer} opened from a menu goes back to the menu button`, async ({ page }) => {
          await page.goto("/overlay-motion.html");
          await open(page, layer);
          const dialog = page.getByRole("dialog", { name: "From menu" });
          await expect(dialog).toBeVisible();
          await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
          await page.keyboard.press("Escape");
          await expect(dialog).toHaveCount(0);
          await expect(page.getByRole("button", { name: "More actions" })).toBeFocused();
        });
      }
    });
  }
}

/** The other layers that are gone once the sheet they opened is there. */
const OTHERS: Record<string, { opener: string; open: (page: Page) => Promise<void> }> = {
  "context menu": { opener: "Row", open: async (page) => {
    await page.getByRole("button", { name: "Row", exact: true }).focus();
    await page.getByRole("button", { name: "Row", exact: true }).click({ button: "right" });
    await page.getByRole("menuitem", { name: "Row details" }).click();
  } },
  popover: { opener: "Quick view", open: async (page) => {
    await page.getByRole("button", { name: "Quick view" }).click();
    await page.getByRole("button", { name: "All details" }).click();
  } },
  "command palette": { opener: "Open palette", open: async (page) => {
    await page.getByRole("button", { name: "Open palette" }).click();
    await page.getByRole("option", { name: "Details" }).click();
  } },
};
test.describe("other layers", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" }, viewport: { width: 1280, height: 900 } });
  for (const [name, { opener, open }] of Object.entries(OTHERS)) {
    test(`closing a sheet opened from a ${name} goes back to what opened the ${name}`, async ({ page }) => {
      await page.goto("/overlay-motion.html");
      await open(page);
      const dialog = page.getByRole("dialog", { name: "From menu" });
      await expect(dialog).toBeVisible();
      await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(page.getByRole("button", { name: opener, exact: true })).toBeFocused();
    });
  }
});
