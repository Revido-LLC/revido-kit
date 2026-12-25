import { test, expect, type Page } from "./test";

test.use({ contextOptions: { reducedMotion: "no-preference" }, viewport: { width: 390, height: 844 } });

const PANEL = "[data-slot=sheet-panel]";
const GRABBER = "[data-slot=sheet-grabber]";

async function openSheet(page: Page, name: string) {
  await page.goto("/overlay-motion.html");
  await page.getByRole("button", { name: `Open ${name}`, exact: true }).click();
  const panel = page.locator(PANEL);
  // At rest: its end sits on the bottom of the screen.
  await expect.poll(async () => { const box = await panel.boundingBox(); return box ? Math.round(box.y + box.height) : 0; }).toBe(844);
  const box = (await panel.boundingBox())!;
  const grip = (await page.locator(GRABBER).boundingBox())!;
  return { panel, top: box.y, height: box.height, x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 };
}
const backdrop = (page: Page) => page.locator("[data-slot=sheet-overlay]").evaluate((element) => {
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = getComputedStyle(element).backgroundColor;
  context.fillRect(0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3]!;
});

test.describe("a bottom sheet dragged by its grabber", () => {
  test("follows the finger with the backdrop, and slides back when it is let go too early", async ({ page }) => {
    const { panel, top, height, x, y } = await openSheet(page, "tall sheet");
    const dimmed = await backdrop(page);
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (const distance of [20, 55, 90]) {
      await page.mouse.move(x, y + distance);
      expect((await panel.boundingBox())!.y).toBeCloseTo(top + distance, 0);
    }
    expect(await backdrop(page)).toBeCloseTo(dimmed * (1 - 90 / height), -1);
    // Still before letting go, so it is not a flick.
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expect.poll(async () => (await panel.boundingBox())!.y).toBeCloseTo(top, 0);
    expect(await backdrop(page)).toBe(dimmed);
  });

  test("closes when it is dragged far, and after a short flick", async ({ page }) => {
    const slow = await openSheet(page, "tall sheet");
    await page.mouse.move(slow.x, slow.y);
    await page.mouse.down();
    await page.mouse.move(slow.x, slow.y + 160, { steps: 4 });
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expect(slow.panel).toHaveCount(0);

    const quick = await openSheet(page, "tall sheet");
    // Real pointer events with their own times: 40px in 32ms.
    await page.locator(GRABBER).evaluate(async (grabber, { x, y }) => {
      const fire = (type: string, clientY: number) => grabber.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: x, clientY, button: type === "pointermove" ? -1 : 0 }));
      grabber.setPointerCapture = () => {};
      fire("pointerdown", y);
      for (const distance of [20, 40]) {
        await new Promise((done) => setTimeout(done, 16));
        fire("pointermove", y + distance);
      }
      fire("pointerup", y + 40);
    }, { x: quick.x, y: quick.y });
    await expect(quick.panel).toHaveCount(0);
  });

  test("gives way a little when it is pulled up, without a gap below", async ({ page }) => {
    const { panel, top, height, x, y } = await openSheet(page, "tall sheet");
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y - 200, { steps: 4 });
    const lifted = top - (await panel.boundingBox())!.y;
    expect(lifted).toBeGreaterThan(10);
    expect(lifted).toBeLessThan(40);
    const fill = await panel.evaluate((element) => ({ height: Number.parseFloat(getComputedStyle(element, "::after").height), same: getComputedStyle(element, "::after").backgroundColor === getComputedStyle(element).backgroundColor }));
    expect(fill).toEqual({ height: 40, same: true });
    await page.mouse.up();
    await expect.poll(async () => { const box = (await panel.boundingBox())!; return Math.round(box.y + box.height); }).toBe(Math.round(top + height));
  });

  test("can be caught while it slides away", async ({ page }) => {
    const { panel, top } = await openSheet(page, "tall sheet");
    const jump = await page.locator(GRABBER).evaluate(async (grabber) => {
      const panel = grabber.closest<HTMLElement>("[data-slot=sheet-panel]")!;
      const fire = (type: string, clientY: number) => grabber.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: 195, clientY, button: type === "pointermove" ? -1 : 0 }));
      const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
      grabber.setPointerCapture = () => {};
      fire("pointerdown", 400);
      fire("pointermove", 560);
      await wait(150);
      fire("pointerup", 560);
      await wait(60);
      const [moving] = panel.getAnimations();
      moving?.pause();
      const before = panel.getBoundingClientRect().top;
      fire("pointerdown", 600);
      const after = panel.getBoundingClientRect().top;
      await wait(150);
      fire("pointermove", 420);
      fire("pointerup", 420);
      return { wasMoving: Boolean(moving), jump: Math.abs(after - before) };
    });
    expect(jump.wasMoving).toBe(true);
    expect(jump.jump).toBeLessThan(1);
    await page.waitForTimeout(500);
    expect((await panel.boundingBox())!.y).toBeCloseTo(top, 0);
  });

  test("comes back when the app keeps it open", async ({ page }) => {
    const { panel, top, x, y } = await openSheet(page, "kept sheet");
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 100, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(800);
    expect((await panel.boundingBox())!.y).toBeCloseTo(top, 0);
  });
});

test("the browser moves a sheet by itself, so a busy page does not hold it up", async ({ page }) => {
  await page.goto("/overlay-motion.html");
  await page.getByRole("button", { name: "Open right sheet" }).click();
  await page.waitForFunction((selector) => document.querySelector(selector)?.getAnimations().some((animation) =>
    (animation.effect as KeyframeEffect).getKeyframes().some((frame) => "transform" in frame)), PANEL, { polling: "raf", timeout: 2000 });
});

test("the command palette is there at once and gone at once", async ({ page }) => {
  await page.addInitScript(() => {
    const names: string[] = [];
    Object.assign(window, { animated: names });
    document.addEventListener("animationstart", (event) => names.push(event.animationName), true);
  });
  await page.goto("/overlay-motion.html");
  await page.getByRole("button", { name: "Open palette" }).click();
  await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1");
  await page.waitForTimeout(200);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { animated: string[] }).animated)).toEqual([]);
});

test("a layer grows from the side of its trigger", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/overlay-motion.html");
  const layers = [
    ["[data-slot=popover]", page.getByRole("button", { name: "Open popover" })],
    ["[data-slot=menu-popover]:has([role=menu]), [role=menu]", page.getByRole("button", { name: "Open menu" })],
  ] as const;
  for (const [selector, trigger] of layers) {
    await trigger.click();
    await expect(page.locator(selector).first()).toBeVisible();
    await page.waitForTimeout(300);
    const from = (await trigger.boundingBox())!;
    const origin = await page.locator(selector).first().evaluate((element) => {
      // The layer itself carries the placement; a menu sits inside it.
      const layer = element.closest<HTMLElement>("[data-placement]")!;
      const box = layer.getBoundingClientRect();
      const [x, y] = getComputedStyle(layer).transformOrigin.split(" ").map(Number.parseFloat);
      return { x: box.left + x!, y: box.top + y! };
    });
    expect(origin.x).toBeGreaterThanOrEqual(from.x);
    expect(origin.x).toBeLessThanOrEqual(from.x + from.width);
    expect(Math.min(Math.abs(origin.y - from.y), Math.abs(origin.y - from.y - from.height))).toBeLessThanOrEqual(12);
    await page.keyboard.press("Escape");
    await expect(page.locator(selector)).toHaveCount(0);
  }
});

test("no hover look is left without a mouse", async ({ page }) => {
  await page.goto("/overlay-motion.html");
  const loose = await page.evaluate(() => {
    const found: string[] = [];
    const walk = (rules: CSSRuleList, hover: boolean, parent: string) => {
      for (const rule of rules) {
        const gated = hover || (rule instanceof CSSMediaRule && /hover:\s*hover/.test(rule.conditionText));
        const path = rule instanceof CSSStyleRule ? `${parent} ${rule.selectorText}` : parent;
        // Declarations straight in a rule, or nested ones after a media query.
        const declares = (rule instanceof CSSStyleRule && rule.style.length > 0) || rule.constructor.name === "CSSNestedDeclarations";
        if (declares && !gated && path.includes(":hover")) found.push(path);
        if ("cssRules" in rule) walk(rule.cssRules as CSSRuleList, gated, path);
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules, false, "");
    return found;
  });
  // The scrollbar is only drawn for a mouse, and Sonner brings its own styles for the close button.
  expect(loose.filter((path) => !/scrollbar-subtle|data-sonner/.test(path))).toEqual([]);
});
