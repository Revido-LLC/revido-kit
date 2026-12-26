import { test, expect, type Page } from "./test";

test.use({ contextOptions: { reducedMotion: "no-preference" }, viewport: { width: 390, height: 844 } });

const PANEL = "[data-slot=sheet-panel]";
const GRABBER = "[data-slot=sheet-grabber]";

async function openSheet(page: Page, name: string, isNew = true) {
  if (isNew) await page.goto("/overlay-motion.html");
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

  test("can be dragged again after it closed under the finger", async ({ page }) => {
    const { panel, x, y } = await openSheet(page, "tall sheet");
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 30);
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await page.mouse.up();
    const again = await openSheet(page, "tall sheet", false);
    await page.mouse.move(again.x, again.y);
    await page.mouse.down();
    await page.mouse.move(again.x, again.y + 60);
    expect((await panel.boundingBox())!.y).toBeCloseTo(again.top + 60, 0);
    await page.mouse.up();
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
    document.addEventListener("transitionrun", (event) => {
      if ((event.target as HTMLElement).closest("[data-slot=dialog-overlay]") && ["opacity", "scale"].includes(event.propertyName)) names.push(event.propertyName);
    }, true);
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

test.describe("on a wide screen", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("the page takes clicks right after a sheet starts to close", async ({ page }) => {
    await page.goto("/overlay-motion.html");
    const counter = page.getByRole("button", { name: /^Pressed/ });
    const box = (await counter.boundingBox())!;
    const panel = page.locator(PANEL);
    for (const [index, wait] of [0, 100, 200].entries()) {
      await page.getByRole("button", { name: "Open right sheet" }).click();
      await expect(panel).toBeVisible();
      await page.waitForTimeout(500);
      await page.keyboard.press("Escape");
      if (wait) await page.waitForTimeout(wait);
      await page.mouse.click(box.x + 8, box.y + 8);
      await expect(counter).toHaveText(`Pressed ${index + 1}`);
      await expect(panel).toHaveCount(0);
    }
    // What the person clicked keeps focus: the sheet does not take it back when it is gone.
    await page.getByRole("button", { name: "Open right sheet" }).click();
    await page.waitForTimeout(500);
    const field = (await page.getByRole("textbox", { name: "Note", includeHidden: true }).boundingBox())!;
    await page.keyboard.press("Escape");
    await page.mouse.click(field.x + 8, field.y + 8);
    await expect(panel).toHaveCount(0);
    await page.waitForTimeout(100);
    await expect(page.getByRole("textbox", { name: "Note" })).toBeFocused();
  });

  test("a sheet opened again while it closes comes back and works", async ({ page }) => {
    await page.goto("/overlay-motion.html");
    const trigger = page.getByRole("button", { name: "Open right sheet" });
    await trigger.click();
    await page.waitForTimeout(500);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(80);
    const box = (await trigger.boundingBox())!;
    await page.mouse.click(box.x + 8, box.y + 8);
    await page.waitForTimeout(600);
    await expect(page.locator(PANEL)).toHaveCount(1);
    await expect(page.locator("[data-slot=sheet-overlay]")).toHaveCSS("pointer-events", "auto");
    await expect(page.locator(PANEL)).toHaveCSS("pointer-events", "auto");
    await page.keyboard.press("Escape");
    await expect(page.locator(PANEL)).toHaveCount(0);
  });

  for (const name of ["dialog", "sheet"]) {
    test(`a ${name} that closes takes no second Enter, and leaves the focus where someone went`, async ({ page }) => {
      await page.goto("/overlay-motion.html");
      const open = page.getByRole("button", { name: `Open save ${name}` });
      const closing = page.locator(`[data-slot=${name}]`);
      await open.click();
      await page.getByRole("button", { name: "Save it" }).focus();
      // The second Enter comes from the page itself, the moment the layer starts to close: from here it could be too late.
      await closing.evaluate((element) => {
        const layer = element.closest("[data-slot$=overlay]")!;
        new MutationObserver((_, watch) => {
          if (!layer.hasAttribute("data-exiting")) return;
          watch.disconnect();
          const target = document.activeElement!;
          (window as unknown as { second: string }).second = String(element.contains(target) && !target.closest("[inert]"));
        }).observe(layer, { attributes: true });
      });
      await page.keyboard.press("Enter");
      await expect.poll(() => page.evaluate(() => (window as unknown as { second?: string }).second)).toBe("false");
      await page.keyboard.press("Enter");
      await expect(closing).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Saved 1" })).toBeFocused();

      await open.click();
      await expect(closing).toBeVisible();
      await page.keyboard.press("Escape");
      await page.getByRole("textbox", { name: "Note" }).click();
      await page.keyboard.type("hello", { delay: 40 });
      await expect(closing).toHaveCount(0);
      await expect(page.getByRole("textbox", { name: "Note" })).toHaveValue("hello");
      await expect(page.getByRole("textbox", { name: "Note" })).toBeFocused();
    });
  }

  test("an open panel does not cut what reaches outside it @webkit", async ({ page }) => {
    await page.goto("/overlay-motion.html?parts");
    const panel = page.locator('[data-slot="accordion-content"], [data-slot="accordion-panel"]').first();
    await expect(panel).toHaveCSS("overflow-y", "visible");
    await page.getByRole("button", { name: "Delivery" }).click();
    expect(await panel.evaluate((element) => getComputedStyle(element).overflowY)).toBe("clip");
  });

  test("a closed panel sheet gives focus back to its button", async ({ page }) => {
    await page.goto("/overlay-motion.html");
    const trigger = page.getByRole("button", { name: "Open panel sheet" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate((panel) => document.querySelector(panel)?.contains(document.activeElement), PANEL)).toBe(true);
    await page.keyboard.press("Escape");
    // At once, not only when it has slid out.
    await expect(trigger).toBeFocused({ timeout: 200 });
    await expect(page.locator(PANEL)).toHaveCount(0);
    await expect(trigger).toBeFocused();

    // Opened again on its way out, it takes focus like the first time.
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused({ timeout: 200 });
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate((panel) => document.querySelector(panel)?.contains(document.activeElement), PANEL)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator(PANEL)).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  const SECTIONS = [
    { name: "disclosure", toggle: "Details", moving: "[data-slot=disclosure-panel]", closed: 0 },
    { name: "accordion", toggle: "Delivery", moving: "[data-slot=accordion-content]", closed: 0 },
    { name: "collapsible card", toggle: /^(Hide|Show) details$/, moving: "[data-slot=collapsible-card-panel]", closed: 0 },
  ];
  for (const { name, toggle, moving, closed } of SECTIONS) {
    test(`a ${name} opens and closes smoothly, and turns around on the way`, async ({ page }) => {
      await page.goto("/overlay-motion.html?parts");
      const button = page.getByRole("button", { name: toggle }).first();
      /** Presses the button after each wait and reads the height of every frame. */
      const heights = (waits: number[]) => button.evaluate(async (element: HTMLElement, { selector, waits }) => {
        const panel = document.querySelector(selector)!;
        const seen: number[] = [];
        for (const wait of waits) {
          element.click();
          const end = performance.now() + wait;
          while (performance.now() < end) { await new Promise(requestAnimationFrame); seen.push(panel.getBoundingClientRect().height); }
        }
        return seen;
      }, { selector: moving, waits });
      const open = (await page.locator(moving).first().boundingBox())!.height;
      expect(open).toBeGreaterThan(100);
      const between = (all: number[]) => new Set(all.filter((height) => height > closed + 1 && height < open - 1).map(Math.round)).size;

      const closing = await heights([500]);
      expect(between(closing)).toBeGreaterThan(4);
      expect(closing.at(-1)).toBe(closed);
      const opening = await heights([500]);
      expect(between(opening)).toBeGreaterThan(4);
      expect(opening.at(-1)).toBeCloseTo(open, 0);
      // Pressed again on the way: it never reaches the end it was going to.
      const turned = await heights([80, 500]);
      expect(Math.min(...turned)).toBeGreaterThan(closed + 1);
      expect(turned.at(-1)).toBeCloseTo(open, 0);
    });
  }

  test("a collapsible card drops its content once closed, and starts fresh", async ({ page }) => {
    await page.goto("/overlay-motion.html?parts");
    const draft = page.getByRole("textbox", { name: "Draft" });
    await draft.fill("Half a thought");
    await page.getByRole("button", { name: "Hide details" }).click();
    await expect(page.locator("[data-slot=collapsible-card] input")).toHaveCount(0);
    await page.getByRole("button", { name: "Show details" }).click();
    await expect(draft).toHaveValue("");
  });

  test("a held key turns months and moves the tab pill without motion", async ({ page }) => {
    await page.goto("/overlay-motion.html?parts");
    await page.getByRole("tab", { name: "Day" }).click();
    await page.waitForTimeout(300);
    for (const label of ["Week", "Month", "Quarter"]) {
      await page.keyboard.press("ArrowRight");
      const trail = await page.getByRole("tab", { name: label }).evaluate(async (tab) => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        return Math.abs(document.querySelector("[data-slot=tab-indicator]")!.getBoundingClientRect().left - tab.getBoundingClientRect().left);
      });
      expect(trail).toBeLessThan(2);
    }
    await page.locator("[role=grid] [role=button][tabindex='0'], [role=grid] button[tabindex='0']").first().focus();
    for (let month = 0; month < 3; month++) {
      await page.keyboard.press("PageDown");
      expect(await page.getByRole("grid").evaluate((grid) => Number(getComputedStyle(grid.closest<HTMLElement>("[style]") ?? grid).opacity))).toBe(1);
    }
  });

  test("a bar for selected rows turns around instead of flashing", async ({ page }) => {
    await page.goto("/overlay-motion.html?parts");
    const { at, next } = await page.getByRole("button", { name: "Select rows" }).evaluate(async (button: HTMLElement) => {
      const frame = () => new Promise(requestAnimationFrame);
      const opacity = () => { const bar = document.querySelector("[data-slot=bulk-action-bar]"); return bar ? Number(getComputedStyle(bar).opacity) : 0; };
      button.click();
      for (let left = 60; left > 0 && opacity() < 0.2; left--) await frame();
      const at = opacity();
      button.click();
      const next: number[] = [];
      for (let left = 6; left > 0; left--) { await frame(); next.push(opacity()); }
      return { at, next };
    });
    expect(Math.max(...next)).toBeLessThan(Math.min(at + 0.35, 0.99));
  });

  test("a loading bar that starts again starts from the left", async ({ page }) => {
    await page.goto("/overlay-motion.html?parts");
    // Follows the bar, not the clock: on a busy machine every step comes late.
    const widths = await page.getByRole("button", { name: "Load" }).evaluate(async (button: HTMLElement) => {
      const bar = () => document.querySelector("[data-slot=top-progress-bar] > div");
      const width = () => new DOMMatrix(getComputedStyle(bar()!).transform).a;
      const until = async (ready: () => boolean) => { for (let left = 300; left > 0 && !ready(); left--) await new Promise(requestAnimationFrame); };
      button.click();
      await until(() => !!bar());
      button.click();
      await until(() => bar()?.parentElement!.getAttribute("aria-valuenow") === "100");
      const last = bar()!;
      for (const animation of last.getAnimations()) animation.finish();
      const full = width();
      button.click();
      await until(() => !!bar() && bar() !== last);
      return { full, isNew: bar() !== last, again: width() };
    });
    expect(widths.full).toBeGreaterThan(0.95);
    expect(widths.isNew).toBe(true);
    expect(widths.again).toBeLessThan(0.3);
  });

  test("an entrance holds no fixed element, and a long list enters in order", async ({ page }) => {
    await page.goto("/overlay-motion.html?parts");
    await page.waitForTimeout(400);
    expect(await page.getByTestId("pinned").evaluate((element) => element.getBoundingClientRect().bottom)).toBe(900);
    const delays = await page.getByTestId("stagger").evaluate((list) => [...list.children].map((item) => Number.parseFloat(getComputedStyle(item).animationDelay)));
    expect(delays).toEqual([...delays].sort((a, b) => a - b));
  });
});

test("with reduced motion the ring of a highlighted message holds still, then goes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/overlay-motion.html?parts");
  // Restarted here, so a slow page load does not count.
  const rings = await page.locator(".chat-highlight").evaluate(async (bubble: HTMLElement) => {
    const [flash] = bubble.getAnimations();
    const at = (time: number) => { flash!.pause(); flash!.currentTime = time; return getComputedStyle(bubble).boxShadow; };
    const first = at(0);
    const late = at(1400);
    flash!.finish();
    return { first, late, after: getComputedStyle(bubble).boxShadow, outline: getComputedStyle(bubble).outlineStyle };
  });
  expect(rings.first).toContain("0px 0px 0px 5px");
  expect(rings.late).toBe(rings.first);
  expect(rings.after).not.toContain("5px");
  expect(rings.outline).toBe("none");
});
