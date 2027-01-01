import { test, expect, type Page } from "./test";

const open = (page: Page, query: string) => page.goto(`/release-parts.html?${query}`);
const label = "[data-slot=label], [data-slot=field-label]";

test.describe("required mark", () => {
  for (const [query, mark] of [["case=marks", '"*"'], ["case=marks&unmarked", "none"]] as const) {
    test(`every field draws it or leaves it out: ${query}`, async ({ page }) => {
      await open(page, query);
      const marks = await page.locator(label).evaluateAll((nodes) => nodes.map((node) => [node.textContent, getComputedStyle(node, "::after").content]));
      expect(marks).toEqual(["Text", "Number", "Phone", "Select", "Combo", "Multi", "Date", "Range", "Time"].map((name) => [name, mark]));
    });
  }
});

/** Where each part of a bar can be pressed, and the bar itself, along the bar. */
/** The browser gives the place of a part in whole pixels, so an area can be half a pixel smaller than it was asked to be. */
const LEAST = 23.4;
const presses = (page: Page, chart: string) => page.getByTestId(chart).locator("[data-slot=stacked-bar-chart-target]").evaluateAll((targets, axis) => {
  const rows = new Map<Element, { start: number; end: number; from: number; to: number }[]>();
  for (const target of targets) {
    const box = target.getBoundingClientRect(), style = getComputedStyle(target, "::after");
    const [start, end, before, after] = axis === "x" ? [box.left, box.right, style.left, style.right] : [box.top, box.bottom, style.top, style.bottom];
    const row = rows.get(target.parentElement!) ?? [];
    rows.set(target.parentElement!, row);
    row.push({ start, end, from: start + parseFloat(before!), to: end - parseFloat(after!) });
  }
  return [...rows.values()].map((row) => {
    row.sort((a, b) => a.start - b.start);
    return { start: row[0]!.start, end: row.at(-1)!.end, from: Math.min(...row.map(({ from }) => from)), to: Math.max(...row.map(({ to }) => to)), sizes: row.map(({ from, to }) => to - from) };
  });
}, chart === "lying" ? "x" : "y");

for (const dir of ["ltr", "rtl"]) test(`small parts of a bar are pressed inside it, when they fit: ${dir}`, async ({ page }) => {
  await open(page, `case=bars&dir=${dir}`);
  for (const chart of ["lying", "upright"]) {
    const [full, small] = await presses(page, chart);
    for (const size of full!.sizes) expect(size, chart).toBeGreaterThanOrEqual(LEAST);
    expect(full!.from, chart).toBeGreaterThanOrEqual(full!.start - 0.6);
    expect(full!.to, chart).toBeLessThanOrEqual(full!.end + 0.6);
    // A bar too small for its parts still has room around it.
    for (const size of small!.sizes) expect(size, chart).toBeGreaterThanOrEqual(LEAST);
  }
});

for (const dir of ["ltr", "rtl"]) test(`the areas of small parts never make a page scroll: ${dir}`, async ({ page }) => {
  for (const width of [420, 280, 200]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page, `case=bars&dir=${dir}`);
    await page.addStyleTag({ content: "section { width: auto !important }" });
    await page.waitForTimeout(100);
    const scroll = await page.evaluate(() => {
      const press = document.createElement("style");
      const sizes = () => [document.documentElement, ...document.querySelectorAll("[data-slot$=-scroll]")].map((element) => [element.scrollWidth, element.scrollHeight]);
      const withAreas = sizes();
      press.textContent = "[data-slot=stacked-bar-chart-target]::after { display: none }";
      document.head.append(press);
      const without = sizes();
      press.remove();
      return { withAreas, without };
    });
    expect(scroll.withAreas, `${width}px`).toEqual(scroll.without);
  }
});

test("a field at the start of its column keeps the width of its input", async ({ page }) => {
  await open(page, "case=fields");
  const widths = await page.evaluate(() => {
    const width = (element: Element | null) => Math.round(element!.getBoundingClientRect().width);
    return [...document.querySelectorAll("[data-slot=text-field], [data-testid=bare]")].map((field) => [width(field), width(field.querySelector("input"))]);
  });
  for (const [field, input] of widths) expect(input).toBe(field);
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true });
  test("the public classes for an input leave its height to the frame of the app, and the Kit's own fields reach 44px", async ({ page }) => {
    await open(page, "case=fields");
    const height = (name: string) => page.getByRole("textbox", { name }).evaluate((input) => input.getBoundingClientRect().height);
    expect(await height("Own")).toBe(30);
    await open(page, "case=marks");
    for (const role of ["Number", "Combo"]) expect(await page.getByLabel(role).first().evaluate((input) => input.getBoundingClientRect().height), role).toBe(44);
  });
});

test("a status label is as high as a line of text, and 24px with the medium size", async ({ page }) => {
  await open(page, "case=status");
  const labels = await page.locator("[data-slot=badge]").evaluateAll((badges) => badges.map((badge) => badge.getBoundingClientRect().height));
  expect(labels).toEqual([20, 24]);
});

test("200 rows: a wide table measures no cell, and a narrow one all of them at once", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await open(page, "case=rows");
  await expect(page.locator("tbody tr")).toHaveCount(200);
  const session = await page.context().newCDPSession(page);
  await session.send("Performance.enable");
  const measured = async () => (await session.send("Performance.getMetrics")).metrics.find(({ name }) => name === "RecalcStyleCount")!.value;
  const update = async () => {
    const before = await measured();
    await page.evaluate(() => (window as unknown as { update: () => void }).update());
    return await measured() - before;
  };
  await update();
  const wide = await update();
  await page.setViewportSize({ width: 400, height: 800 });
  await expect(page.locator("tbody [data-empty]")).toHaveCount(400);
  await update();
  const narrow = await update();
  expect(wide).toBeLessThan(10);
  expect(narrow).toBeLessThan(10);
});

test("the check in a script and the classes agree on the width of a tablet with a larger browser font", async ({ page }) => {
  // Chromium's own font setting: 48rem in a media query is then 48 × 20px.
  const session = await page.context().newCDPSession(page);
  await session.send("Page.enable");
  await session.send("Page.setFontSizes", { fontSizes: { standard: 20 } });
  for (const [width, is] of [[800, "narrow"], [1000, "wide"]] as const) {
    await page.setViewportSize({ width, height: 600 });
    await open(page, "case=width");
    expect(await page.evaluate(() => matchMedia("(min-width: 48rem)").matches), "the browser takes the font size").toBe(is === "wide");
    const shown = is === "wide" ? "block" : "none";
    for (const id of ["class", "window-class", "scope-class"]) expect(await page.getByTestId(id).evaluate((node) => getComputedStyle(node).display), `${id} at ${width}px`).toBe(shown);
    await expect(page.locator("output")).toHaveText([is, is]);
  }
});
