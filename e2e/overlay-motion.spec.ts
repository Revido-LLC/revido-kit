import { test, expect, type Page } from "@playwright/test";

/**
 * React Aria hides an entering overlay with an inline `opacity: 0` until it is ready, then puts the old inline value
 * back. On touch that takes at least two frames. An overlay whose own fade also lives in inline `opacity` can finish
 * first, and is then set back to 0 for ever: invisible, and still taking every tap. jsdom has no frames to show it.
 */
const OVERLAYS = {
  "right sheet": "[data-slot=sheet-overlay]",
  "left sheet": "[data-slot=sheet-overlay]",
  "bottom sheet": "[data-slot=sheet-overlay]",
  "form sheet": "[data-slot=sheet-overlay]",
  "panel sheet": "[data-slot=sheet-panel]",
  peek: "[data-slot=peek]",
  dialog: "[data-slot=dialog-overlay]",
  alert: "[role=alertdialog]",
  popover: "[data-slot=popover]",
  menu: "[role=menu]",
};

/** The lowest opacity between the element and the page: 1 only when it can really be seen. */
const shown = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  let lowest = 1;
  for (let node: Element | null = el; node; node = node.parentElement) lowest = Math.min(lowest, Number(getComputedStyle(node).opacity));
  return lowest;
});

for (const touch of [true, false]) {
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    test.describe(`${touch ? "touch" : "mouse"}, motion ${reducedMotion}`, () => {
      test.use({ hasTouch: touch, isMobile: touch, contextOptions: { reducedMotion }, viewport: { width: touch ? 390 : 1440, height: 844 } });
      for (const [name, selector] of Object.entries(OVERLAYS)) {
        test(`${name} ends visible`, async ({ page }) => {
          await page.goto("/overlay-motion.html");
          const trigger = page.getByRole("button", { name: `Open ${name}`, exact: true });
          await (touch ? trigger.tap() : trigger.click());
          await expect(page.locator(selector).first()).toBeAttached();
          // Longer than every entrance and than React Aria's wait for a screen keyboard.
          await page.waitForTimeout(900);
          expect(await shown(page, selector)).toBe(1);
        });
      }
    });
  }
}

test.describe("closing", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 760, height: 844 } });
  test("a tap on the visible backdrop closes the sheet and removes it", async ({ page }) => {
    await page.goto("/overlay-motion.html");
    await page.getByRole("button", { name: "Open right sheet" }).tap();
    const overlay = page.locator("[data-slot=sheet-overlay]");
    await expect(overlay).toHaveCSS("opacity", "1");
    await page.touchscreen.tap(20, 400);
    await expect(overlay).toHaveCount(0);
  });
});

/** Layers that fade and zoom through React Aria's entering and exiting states, and how to open each one. */
const LAYERS: Record<string, { selector: string; open: (page: Page) => Promise<void> }> = {
  popover: { selector: "[data-slot=popover]", open: (page) => page.getByRole("button", { name: "Open popover" }).click() },
  menu: { selector: "[role=menu]", open: (page) => page.getByRole("button", { name: "Open menu" }).click() },
  select: { selector: "[role=listbox]", open: (page) => page.getByRole("button", { name: /Status/ }).click() },
  "date picker": { selector: "[role=dialog]", open: (page) => page.getByRole("group", { name: "Due" }).getByRole("button").first().click() },
  tooltip: { selector: "[role=tooltip]", open: async (page) => {
    // React Aria opens a hover tooltip on movement over the trigger, so move in from outside, as a person does.
    const box = (await page.getByRole("button", { name: "Show tooltip" }).boundingBox())!;
    await page.mouse.move(box.x + box.width + 40, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  } },
};
for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test.describe(`opening and closing, motion ${reducedMotion}`, () => {
    test.use({ contextOptions: { reducedMotion }, viewport: { width: 1280, height: 900 } });
    for (const [name, { selector, open }] of Object.entries(LAYERS)) {
      test(`${name} ${reducedMotion === "reduce" ? "does not animate" : "animates"}`, async ({ page }) => {
        await page.addInitScript(() => {
          const names: string[] = [];
          Object.assign(window, { animated: names });
          document.addEventListener("animationstart", (event) => { if (["enter", "exit"].includes(event.animationName)) names.push(event.animationName); }, true);
        });
        await page.goto("/overlay-motion.html");
        await open(page);
        await expect(page.locator(selector).first()).toBeVisible();
        await page.waitForTimeout(300);
        await page.keyboard.press("Escape");
        await expect(page.locator(selector)).toHaveCount(0);
        const animated = await page.evaluate(() => [...new Set((window as unknown as { animated: string[] }).animated)].sort());
        expect(animated).toEqual(reducedMotion === "reduce" ? [] : ["enter", "exit"]);
      });
    }
  });
}
