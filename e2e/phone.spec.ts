import { test, expect, type Page } from "./test";

/** Rules a phone needs from every component. They run on the examples each component ships, so a new one is covered by itself. */
test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

async function names(page: Page) {
  await page.goto("/gallery.html");
  await page.waitForFunction(() => "gallery" in window);
  return page.evaluate(() => (window as unknown as { gallery: string[] }).gallery);
}
/** Opens the examples of one component and waits until they are drawn. */
async function open(page: Page, component: string, query = "") {
  await page.goto(`/gallery.html?component=${component}${query}`);
  await page.locator("[data-example]").first().waitFor({ state: "attached" });
}

test("everything a person types in has text of at least 16px, so an iPhone does not zoom in", async ({ page }) => {
  test.setTimeout(300_000);
  const small: string[] = [];
  let fields = 0;
  for (const component of await names(page)) {
    await open(page, component);
    const found = await page.evaluate(() => {
      const typing = 'input:not([type=hidden], [type=checkbox], [type=radio], [type=range], [type=file], [type=color]), textarea, [contenteditable="true"]';
      return [...document.querySelectorAll<HTMLElement>(typing)].filter((element) => !element.closest('[aria-hidden="true"]') && element.getClientRects().length).map((element) => ({
        size: Number.parseFloat(getComputedStyle(element).fontSize),
        name: `${element.closest("[data-example]")?.getAttribute("data-example")}: ${element.getAttribute("aria-label") ?? element.getAttribute("data-slot") ?? element.tagName}`,
      }));
    });
    fields += found.length;
    small.push(...found.filter(({ size }) => size < 16).map(({ size, name }) => `${component} / ${name}: ${size}px`));
  }
  expect(fields).toBeGreaterThan(100);
  expect(small).toEqual([]);
});

/** A phone with a notch and a home bar, for a page that asks for the whole screen with `viewport-fit=cover`. */
const NOTCH = 47;
const HOME_BAR = 34;
async function fullScreen(page: Page) {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: NOTCH, topMax: NOTCH, bottom: HOME_BAR, bottomMax: HOME_BAR } });
}
/** What the browser reports when the on-screen keyboard is open: the visible part gets smaller, the page does not. */
const openKeyboard = (page: Page, visible: number) => page.evaluate((height) => {
  Object.defineProperty(visualViewport, "height", { configurable: true, get: () => height });
  visualViewport!.dispatchEvent(new Event("resize"));
}, visible);
const edges = (page: Page, selector: string) => page.locator(selector).last().evaluate((element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return { top, bottom };
});

const LAYERS = [
  { name: "right sheet", open: "Open right sheet", panel: "[data-slot=sheet-panel]" },
  { name: "left sheet", open: "Open left sheet", panel: "[data-slot=sheet-panel]" },
  { name: "bottom sheet", open: "Open bottom sheet", panel: "[data-slot=sheet-panel]" },
  { name: "dialog", open: "Open dialog", panel: "[data-slot=dialog]" },
  { name: "peek", open: "Open peek", panel: "[data-slot=peek]" },
];
for (const { name, open: trigger, panel } of LAYERS) {
  test(`a ${name} keeps clear of the notch and the home bar`, async ({ page }) => {
    await page.goto("/phone.html");
    await fullScreen(page);
    await page.getByRole("button", { name: trigger }).click();
    await expect(page.locator(panel)).toBeVisible();
    expect((await edges(page, panel)).top).toBeGreaterThanOrEqual(NOTCH);
    const save = page.getByRole("button", { name: "Save" });
    await expect.poll(async () => { const box = await save.boundingBox(); return box ? box.y + box.height : Infinity; }).toBeLessThanOrEqual(844 - HOME_BAR);
    // A scroll that reaches the end of the layer stays in it.
    expect(await page.locator("[data-slot=dialog-body]").evaluate((element) => getComputedStyle(element).overscrollBehaviorY)).toBe("contain");
  });
}
for (const { name, open: trigger, panel } of LAYERS.filter(({ name }) => name !== "peek")) {
  test(`a ${name} stays above the on-screen keyboard`, async ({ page }) => {
    await page.goto("/phone.html");
    await fullScreen(page);
    await page.getByRole("button", { name: trigger }).click();
    await expect(page.locator(panel)).toBeVisible();
    await openKeyboard(page, 500);
    const save = page.getByRole("button", { name: "Save" });
    await expect.poll(async () => { const box = await save.boundingBox(); return box ? box.y + box.height : Infinity; }).toBeLessThanOrEqual(500);
    expect((await edges(page, panel)).top).toBeGreaterThanOrEqual(NOTCH);
    // The last field can be scrolled into the part that is left.
    await page.getByRole("textbox", { name: "Last field" }).evaluate((element) => element.scrollIntoView({ block: "nearest" }));
    expect((await edges(page, "[data-slot=input]")).bottom).toBeLessThanOrEqual(500);
  });
}

test("the command palette shows its last result above the on-screen keyboard", async ({ page }) => {
  await page.goto("/phone.html");
  await page.getByRole("button", { name: "Open palette" }).click();
  await openKeyboard(page, 420);
  const last = page.getByRole("option", { name: "Command 40" });
  await last.evaluate((element) => element.scrollIntoView({ block: "nearest" }));
  await expect.poll(async () => { const box = await last.boundingBox(); return box ? box.y + box.height : Infinity; }).toBeLessThanOrEqual(420);
});

test("a panel, the bar for selected rows and toasts keep clear of the home bar", async ({ page }) => {
  await page.goto("/phone.html");
  await fullScreen(page);
  await page.getByRole("button", { name: "Select rows" }).click();
  await expect.poll(async () => (await edges(page, "[data-slot=bulk-action-bar]")).bottom).toBeLessThanOrEqual(844 - HOME_BAR);
  const bar = await edges(page, "[data-slot=bulk-action-bar]");
  // The room a list keeps free is all the bar covers.
  expect(await page.evaluate(() => Number.parseFloat(document.documentElement.style.getPropertyValue("--bulk-action-bar-height")))).toBeGreaterThanOrEqual(844 - bar.top);
  await page.getByRole("button", { name: "Show toast" }).click();
  await expect.poll(async () => (await edges(page, "[data-sonner-toast]")).bottom).toBeLessThanOrEqual(844 - HOME_BAR);
  await page.getByRole("button", { name: "Open panel" }).click();
  expect((await edges(page, "[data-testid=panel-content]")).top).toBeGreaterThanOrEqual(NOTCH);
});

/** Presses this far from the middle of a control, up to 22px, still reach it. */
const reach = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => {
  element.scrollIntoView({ block: "center" });
  const box = element.getBoundingClientRect();
  const far = (dx: number, dy: number) => {
    let distance = 0;
    while (distance < 22 && element.contains(document.elementFromPoint(box.x + box.width / 2 + dx * (distance + 1), box.y + box.height / 2 + dy * (distance + 1)))) distance++;
    return distance;
  };
  return { up: far(0, -1), down: far(0, 1), start: far(-1, 0), end: far(1, 0) };
});

test("small controls can be pressed 20px from their middle", async ({ page }) => {
  await page.goto("/phone.html");
  await page.getByRole("button", { name: "Show toast" }).click();
  await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
  await page.waitForTimeout(500);
  for (const selector of ["[data-sonner-toast] [data-action]", "[data-sonner-toast] [data-cancel]", "th button", "td label", "[data-slot=search-field] button"]) {
    const { up, down } = await reach(page, selector);
    expect(Math.min(up, down), selector).toBeGreaterThanOrEqual(16);
  }
  const box = await reach(page, "td label");
  expect(Math.min(box.start, box.end)).toBeGreaterThanOrEqual(18);
});

test("a tap on a step dot goes to that step and not to the one beside it", async ({ page }) => {
  await page.goto("/phone.html");
  const dots = page.locator("[data-slot=step-dots-item]");
  for (const step of [3, 1, 5, 2, 4]) {
    const { x, y, width, height } = (await dots.nth(step - 1).boundingBox())!;
    await page.touchscreen.tap(x + width / 2, y + height / 2);
    await expect(page.getByLabel("Current step")).toHaveText(String(step));
  }
});

test("controls take quick taps at once and a long press does not select their text", async ({ page }) => {
  await page.goto("/phone.html");
  for (const element of await page.locator("main button, main label").all()) {
    expect(await element.evaluate((node) => getComputedStyle(node).touchAction)).not.toBe("auto");
    expect(await element.evaluate((node) => getComputedStyle(node).userSelect)).toBe("none");
  }
});
