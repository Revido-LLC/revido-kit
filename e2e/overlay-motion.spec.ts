import { test, expect, type Page } from "./test";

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
    const trigger = page.getByRole("button", { name: "Show tooltip" });
    await trigger.scrollIntoViewIfNeeded();
    const box = (await trigger.boundingBox())!;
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
          document.addEventListener("transitionrun", (event) => {
            const layer = event.target as HTMLElement;
            if (event.propertyName === "opacity" && layer.matches("[data-placement]")) names.push(layer.hasAttribute("data-exiting") ? "exit" : "enter");
          }, true);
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

/** Every layer that opens from a button, and the element whose fade is the layer's own. */
const FADING = {
  popover: "[data-slot=popover]",
  menu: "[data-slot=menu-popover]",
  dialog: "[data-slot=dialog-overlay]",
  image: "[data-slot=image-viewer-overlay]",
};

test.describe("closed while it still opens", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" }, viewport: { width: 1280, height: 900 } });
  for (const [name, selector] of Object.entries(FADING)) {
    test(`${name} turns around from where it is`, async ({ page }) => {
      await page.goto("/overlay-motion.html");
      const { at, after } = await page.getByRole("button", { name: `Open ${name}`, exact: true }).evaluate(async (trigger: HTMLElement, layer) => {
        const frame = () => new Promise(requestAnimationFrame);
        const opacity = () => { const element = document.querySelector(layer); return element ? Number(getComputedStyle(element).opacity) : 0; };
        trigger.focus();
        trigger.click();
        for (let left = 60; left > 0 && opacity() < 0.2; left--) await frame();
        const at = opacity();
        document.querySelector(layer)!.querySelector("[role=dialog], [role=menu]")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        const after: number[] = [];
        for (let left = 60; left > 0 && document.querySelector(layer); left--) { await frame(); after.push(opacity()); }
        return { at, after };
      }, selector);
      expect(at).toBeGreaterThan(0.1);
      expect(at).toBeLessThan(0.95);
      // One frame may still pass before React has closed it.
      expect(Math.max(...after)).toBeLessThan(Math.min(at + 0.35, 0.99));
      await expect(page.locator(selector)).toHaveCount(0);
    });
  }
});

// React Aria cancels what runs on a layer when it shows it, which on touch is some frames after it mounts. A layer that
// was closed before then must not wait for ever for the transition it lost, invisible and in the way of every tap.
for (const touch of [true, false]) {
  test.describe(`opened and closed quickly, ${touch ? "touch" : "mouse"}`, () => {
    test.use({ hasTouch: touch, isMobile: touch, contextOptions: { reducedMotion: "no-preference" }, viewport: { width: touch ? 390 : 1280, height: 844 } });
    test("leaves nothing behind", async ({ page }) => {
      await page.goto("/overlay-motion.html");
      for (const [name, selector] of Object.entries(FADING)) {
        const trigger = page.getByRole("button", { name: `Open ${name}`, exact: true });
        for (const delay of [0, 8, 24, 60, 140]) {
          await trigger.evaluate(async (element: HTMLElement, { layer, delay }) => {
            element.focus();
            element.click();
            // 0: in the first moment the layer exists, before a frame.
            await (delay ? new Promise((done) => setTimeout(done, delay)) : null);
            document.querySelector(layer)?.querySelector("[role=dialog], [role=menu]")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
          }, { layer: selector, delay });
          await expect(page.locator(selector), `${name} closed after ${delay}ms`).toHaveCount(0, { timeout: 2000 });
        }
        // A person still opens it, and it ends visible.
        await (touch ? trigger.tap() : trigger.click());
        await expect(page.locator(selector)).toHaveCSS("opacity", "1");
        await expect.poll(() => page.locator(selector).evaluate((layer) => layer.contains(document.activeElement)), `${name} takes focus`).toBe(true);
        await page.keyboard.press("Escape");
        await expect(page.locator(selector)).toHaveCount(0);
      }
    });
  });
}

test("a closing dialog lets the next click through", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/overlay-motion.html");
  const trigger = page.getByRole("button", { name: "Open dialog" });
  await trigger.click();
  await expect(page.locator("[data-slot=dialog-overlay]")).toHaveCSS("opacity", "1");
  const hit = await trigger.evaluate(async (element) => {
    const dialog = document.querySelector("[data-slot=dialog]")!;
    const box = dialog.getBoundingClientRect();
    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await new Promise((done) => setTimeout(done, 20));
    const at = element.getBoundingClientRect();
    return {
      isClosing: dialog.isConnected,
      trigger: element.contains(document.elementFromPoint(at.x + at.width / 2, at.y + at.height / 2)),
      behind: dialog.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
    };
  });
  expect(hit).toEqual({ isClosing: true, trigger: true, behind: false });
});

test("a dialog opened again while it closes takes focus back, so Escape still works", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/overlay-motion.html");
  for (const [name, selector] of [["dialog", FADING.dialog], ["image", FADING.image]] as const) {
    const trigger = page.getByRole("button", { name: `Open ${name}`, exact: true });
    await trigger.click();
    await expect(page.locator(selector)).toHaveCSS("opacity", "1");
    const wasClosing = await trigger.evaluate(async (element: HTMLElement, layer) => {
      const overlay = document.querySelector(layer)!;
      overlay.querySelector("[role=dialog]")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      await new Promise((done) => setTimeout(done, 30));
      const closing = overlay.isConnected && overlay.hasAttribute("data-exiting");
      element.focus();
      element.click();
      return closing;
    }, selector);
    expect(wasClosing).toBe(true);
    // `click()` from a script counts as a screen reader's, and React Aria then moves focus out of the dialog for a frame,
    // half a second after it first opened. An Escape in that frame goes nowhere. A real mouse move ends that mode.
    await page.mouse.move(5, 5);
    await page.mouse.move(8, 8);
    await expect(page.locator(selector)).toHaveCSS("opacity", "1");
    await expect.poll(() => page.locator(selector).evaluate((overlay) => overlay.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator(selector)).toHaveCount(0).catch(async (error: Error) => {
      // Failed once on CI and never since: whether Escape was missed or the closing never ended decides where to look.
      error.message += `\nThe layer that stayed: ${JSON.stringify(await page.locator(selector).evaluateAll((layers) => layers.map((layer) => ({
        isExiting: layer.hasAttribute("data-exiting"),
        opacity: getComputedStyle(layer).opacity,
        animations: layer.getAnimations({ subtree: true }).map((animation) => `${(animation as CSSTransition).transitionProperty} ${animation.playState}`),
        focus: document.activeElement?.outerHTML.slice(0, 120),
      }))))}`;
      throw error;
    });
  }
});
