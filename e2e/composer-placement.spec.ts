import { test, expect, waitForFont } from "./test";

const sizes = [[1440, 900], [1440, 600], [800, 867], [375, 812], [375, 500], [812, 375]] as const;
const rows: { name: string; width: number; height: number; visual: number; surface: string; side: "top" | "bottom" }[] = [
  ...sizes.flatMap(([width, height]) => (["conversation", "panel"] as const).map((surface) => ({ name: `${surface} ${width}×${height}`, width, height, visual: height, surface, side: "top" as const }))),
  ...(["conversation", "panel"] as const).map((surface) => ({ name: `${surface} keyboard 812→420`, width: 375, height: 812, visual: 420, surface, side: "top" as const })),
  ...(["conversation", "panel"] as const).map((surface) => ({ name: `${surface} landscape keyboard 375→170`, width: 812, height: 375, visual: 170, surface, side: "bottom" as const })),
  { name: "Rev Home 1440×900", width: 1440, height: 900, visual: 900, surface: "home", side: "bottom" },
  { name: "Rev Home 375×812", width: 375, height: 812, visual: 812, surface: "home", side: "bottom" },
  { name: "Rev Home 375×500", width: 375, height: 500, visual: 500, surface: "home", side: "top" },
  { name: "Rev Home 812×375", width: 812, height: 375, visual: 375, surface: "home", side: "top" },
];

for (const row of rows) for (const theme of ["light", "dark"] as const) for (const trigger of ["@", "$", "/"] as const) {
  test(`${row.name}, ${theme}, ${trigger}`, async ({ page }) => {
    await page.setViewportSize({ width: row.width, height: row.height });
    if (row.visual !== row.height) await page.addInitScript((height) => {
      const native = window.visualViewport;
      Object.defineProperty(window, "visualViewport", { configurable: true, value: {
        offsetLeft: 0, offsetTop: 0, width: window.innerWidth, height,
        addEventListener: native?.addEventListener.bind(native) ?? (() => {}),
        removeEventListener: native?.removeEventListener.bind(native) ?? (() => {}),
      } });
    }, row.visual);
    await page.goto(`/?composer-placement=${row.surface}&visual-height=${row.visual}&theme=${theme}`);
    const textbox = page.getByRole("textbox", { name: "Rev message" });
    await textbox.click();
    await page.keyboard.insertText(trigger);
    const menu = page.locator('[data-slot="editor-suggestion-menu"]');
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("data-side", row.side);
    await expect.poll(() => menu.getByRole("option").count()).toBeGreaterThanOrEqual(15);
    const geometry = await page.evaluate(() => {
      const textbox = document.querySelector('[role="textbox"]') as HTMLElement & { editor: { view: { coordsAtPos: (position: number) => { top: number; bottom: number }; }; state: { selection: { to: number } } } };
      const caret = textbox.editor.view.coordsAtPos(textbox.editor.state.selection.to);
      const menu = document.querySelector('[data-slot="editor-suggestion-menu"]')!.getBoundingClientRect();
      const viewport = window.visualViewport!;
      const shell = document.querySelector('[data-slot="editor-composer"]')!.getBoundingClientRect();
      return { caret, shell: { top: shell.top }, menu: { top: menu.top, bottom: menu.bottom, left: menu.left, right: menu.right, width: menu.width, height: menu.height }, viewport: { top: viewport.offsetTop, bottom: viewport.offsetTop + viewport.height, left: viewport.offsetLeft, right: viewport.offsetLeft + viewport.width, width: viewport.width } };
    });
    const aboveEdge = Math.min(geometry.caret.top, geometry.shell.top);
    const room = row.side === "top" ? aboveEdge - geometry.viewport.top : geometry.viewport.bottom - geometry.caret.bottom;
    expect(geometry.menu.height).toBeCloseTo(Math.max(0, Math.min(320, room - 12)), 0);
    expect(geometry.menu.width).toBeCloseTo(Math.min(320, geometry.viewport.width - 16), 0);
    expect(geometry.menu.left).toBeGreaterThanOrEqual(geometry.viewport.left + 7.5);
    expect(geometry.menu.right).toBeLessThanOrEqual(geometry.viewport.right - 7.5);
    expect(geometry.menu.top).toBeGreaterThanOrEqual(geometry.viewport.top + 7.5);
    expect(geometry.menu.bottom).toBeLessThanOrEqual(geometry.viewport.bottom - 7.5);
    if (row.side === "top") expect(aboveEdge - geometry.menu.bottom).toBeGreaterThanOrEqual(3.5);
    else expect(geometry.menu.top - geometry.caret.bottom).toBeGreaterThanOrEqual(3.5);
  });
}

test("moves an open menu when the keyboard changes the visual viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/?composer-placement=conversation");
  const textbox = page.getByRole("textbox", { name: "Rev message" });
  await textbox.click();
  await page.keyboard.insertText("@");
  const menu = page.locator('[data-slot="editor-suggestion-menu"]');
  await expect(menu).toHaveAttribute("data-side", "top");
  await expect(page.getByRole("option", { name: "Person 0 with a long full name that should truncate in the menu, Full summary for Person 0 that also needs truncation" })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(textbox).toHaveAttribute("aria-activedescendant", /.+/);
  const active = await textbox.getAttribute("aria-activedescendant");
  await page.evaluate(() => {
    const composer = document.querySelector('[data-slot="editor-composer"]')!.parentElement!;
    composer.style.top = "288px";
    Object.defineProperty(window.visualViewport!, "height", { configurable: true, value: 420 });
    window.visualViewport!.dispatchEvent(new Event("resize"));
  });
  await expect.poll(async () => (await menu.boundingBox())?.height).toBeLessThan(320);
  await expect(menu).toHaveAttribute("data-side", "top");
  await expect(textbox).toHaveAttribute("aria-activedescendant", active!);
});

test("a one-row agent status menu fits its content above the caret", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 867 });
  await page.goto("/?composer-placement=conversation&status=agents");
  const textbox = page.getByRole("textbox", { name: "Rev message" });
  await textbox.click();
  await page.keyboard.insertText("$");
  const menu = page.locator('[data-slot="editor-suggestion-menu"]');
  const status = page.getByRole("option", { name: "No agents available in Rev yet · Set up agents" });
  await expect(status).toBeVisible();
  await expect(menu).toHaveAttribute("data-side", "top");
  await expect.poll(async () => (await menu.boundingBox())?.height).toBeLessThan(100);
  const menuBox = (await menu.boundingBox())!;
  const rowBox = (await status.boundingBox())!;
  expect(menuBox.height).toBeGreaterThanOrEqual(rowBox.height);
  expect(menuBox.height - rowBox.height).toBeLessThan(40);
  const caretTop = await textbox.evaluate((element) => {
    const editor = (element as HTMLElement & { editor: { view: { coordsAtPos: (position: number) => { top: number } }; state: { selection: { to: number } } } }).editor;
    return editor.view.coordsAtPos(editor.state.selection.to).top;
  });
  expect(caretTop - (menuBox.y + menuBox.height)).toBeGreaterThanOrEqual(4);
});

test("skill footer action is a visible, keyboard-focused new-tab link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?composer-placement=conversation");
  const textbox = page.getByRole("textbox", { name: "Rev message" });
  await textbox.click();
  await page.keyboard.insertText("/");
  const link = page.getByRole("link", { name: "Manage skills (opens in a new tab)" });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  await link.focus();
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("outline-style", "none");
  await expect(link).toHaveCSS("box-shadow", /.+/);
});

test("coarse pointer rows are 44px and long names keep their full accessible name", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  await page.goto(`${test.info().project.use.baseURL}/?composer-placement=conversation`);
  await waitForFont(page);
  const textbox = page.getByRole("textbox", { name: "Rev message" });
  await textbox.click(); await page.keyboard.insertText("@");
  const option = page.getByRole("option", { name: "Person 0 with a long full name that should truncate in the menu, Full summary for Person 0 that also needs truncation" });
  await expect(option).toBeVisible();
  expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await context.close();
});

for (const direction of ["ltr", "rtl"] as const) test(`the narrow @ filter row fades until scrolled and reveals a type-word selection (${direction})`, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`/?composer-placement=conversation${direction === "rtl" ? "&rtl" : ""}`);
  const textbox = page.getByRole("textbox", { name: "Rev message" });
  await textbox.click(); await page.keyboard.insertText("@");
  const filters = page.getByRole("group", { name: "Filter by type" });
  const strip = filters.locator(".overflow-x-auto");
  // The row's end fades under a More control; no filter word may show cut off beneath it.
  const more = filters.getByRole("button", { name: "More filters" });
  await expect(more).toBeVisible();
  await expect(strip).toHaveCSS("direction", direction);
  // Distances from the row's start edge, so both directions are checked alike.
  const row = await filters.evaluate((group, isRtl) => {
    const edge = group.getBoundingClientRect();
    const more = group.querySelector('[aria-label="More filters"]')!.getBoundingClientRect();
    return {
      more: isRtl ? edge.right - more.right : more.left - edge.left,
      words: [...group.querySelectorAll(".overflow-x-auto > button")].filter((button) => getComputedStyle(button).visibility === "visible").map((button) => { const box = button.getBoundingClientRect(); return isRtl ? edge.right - box.left : box.right - edge.left; }),
    };
  }, direction === "rtl");
  expect(row.words.length).toBeGreaterThan(1);
  expect(Math.max(...row.words)).toBeLessThanOrEqual(row.more);
  await strip.evaluate((element, isRtl) => { element.scrollLeft = isRtl ? -element.scrollWidth : element.scrollWidth; }, direction === "rtl");
  await expect(more).toHaveCount(0);
  await textbox.press("Escape");
  await expect(page.locator('[data-slot="editor-suggestion-menu"]')).toHaveCount(0);
  await textbox.press("Backspace");
  await expect(textbox).toBeEmpty();
  await page.keyboard.insertText("@deal acme");
  const deals = filters.getByRole("button", { name: "Deals" });
  await expect(deals).toHaveAttribute("aria-pressed", "true");
  await expect(deals).toBeVisible();
  const visible = await deals.evaluate((button, isRtl) => {
    const selected = button.getBoundingClientRect();
    const strip = button.parentElement!.getBoundingClientRect();
    const more = button.closest('[role="group"]')!.querySelector('[aria-label="More filters"]')?.getBoundingClientRect();
    return isRtl ? selected.right <= strip.right && selected.left >= Math.max(strip.left, more?.right ?? -Infinity)
      : selected.left >= strip.left && selected.right <= Math.min(strip.right, more?.left ?? Infinity);
  }, direction === "rtl");
  expect(visible).toBe(true);
});
