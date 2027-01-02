import { test, expect, type Locator, type Page } from "./test";

/** What only a real render proves about the small controls: the area that answers a finger, and where things stand. */
const open = async (page: Page, query = "") => {
  await page.goto(`/controls.html?${query}`);
  await expect(page.locator("[data-part=theme-scope]")).toBeVisible();
};

/** How far from its center a control still answers, per side, and the box that is drawn. */
const reach = (control: Locator) => control.evaluate((element) => {
  // A command scrolls its own list only.
  Element.prototype.scrollIntoView.call(element, { block: "center", behavior: "instant" });
  const box = element.getBoundingClientRect();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const along = (dx: number, dy: number) => {
    let steps = 0;
    while (steps < 400 && element.contains(document.elementFromPoint(x + dx * (steps + 1), y + dy * (steps + 1)))) steps++;
    return steps;
  };
  return { width: along(-1, 0) + along(1, 0) + 1, height: along(0, -1) + along(0, 1) + 1, drawn: { width: Math.round(box.width), height: Math.round(box.height) } };
});

const CONTROLS = {
  "segmented-control": "[data-slot=segmented-control]:not([data-overflow]) [data-slot=segmented-control-option]",
  tabs: "[data-slot=tab]",
  select: "[data-slot=select-trigger]",
  "color-picker": "button",
  "number-field": "[data-slot=number-field]:not([data-narrow]) button",
  "search-field": "button",
  "data-table": "th button",
  command: "[data-slot=command-item]",
};

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  for (const dir of ["ltr", "rtl"]) for (const [part, selector] of Object.entries(CONTROLS)) {
    test(`${part} has 44px to press, ${dir}`, async ({ page }) => {
      await open(page, `dir=${dir}`);
      const controls = await page.locator(`[data-part=${part}] ${selector}`).all();
      expect(controls.length).toBeGreaterThan(1);
      for (const control of controls) {
        const { width, height, drawn } = await reach(control);
        expect(height).toBeGreaterThanOrEqual(44);
        // Options that touch each other at the sides are as wide as they are drawn.
        expect(width).toBeGreaterThanOrEqual(part === "segmented-control" || part === "tabs" ? drawn.width - 1 : 44);
      }
    });
  }

  test("a narrow number field keeps its buttons together, and each answers for its own half", async ({ page }) => {
    await open(page);
    const [minus, plus] = [page.getByRole("button", { name: "Decrease Narrow" }), page.getByRole("button", { name: "Increase Narrow" })];
    await minus.scrollIntoViewIfNeeded();
    const [left, right] = [(await minus.boundingBox())!, (await plus.boundingBox())!];
    expect(right.x - left.x - left.width).toBe(2);
    const value = page.getByRole("textbox", { name: "Narrow" });
    await page.touchscreen.tap(left.x + left.width - 1, left.y + 10);
    await expect(value).toHaveValue("99");
    await page.touchscreen.tap(right.x + 1, right.y + 10);
    await expect(value).toHaveValue("100");
  });

  test("the text of a search field still takes the focus up to the clear button", async ({ page }) => {
    await open(page);
    const input = page.getByRole("searchbox", { name: "Search md" });
    await input.scrollIntoViewIfNeeded();
    const box = (await input.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width - 3, box.y + box.height / 2);
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("Desk");
  });

  test("a segmented control that scrolls sideways does not scroll up and down", async ({ page }) => {
    await open(page);
    const track = page.locator("[data-narrow] [data-slot=segmented-control]");
    await expect(track).toHaveAttribute("data-overflow", "");
    expect(await track.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0);
  });
});

test("with a mouse nothing reaches further than it is drawn", async ({ page }) => {
  await open(page);
  for (const [part, selector] of Object.entries(CONTROLS)) {
    const { height, drawn } = await reach(page.locator(`[data-part=${part}] ${selector}`).first());
    expect(height, part).toBeLessThanOrEqual(drawn.height + 1);
  }
});

for (const dir of ["ltr", "rtl"]) for (const theme of ["light", "dark"]) {
  test(`the thumb of a switch stays in its track, and off looks the same in every brand, ${dir} ${theme}`, async ({ page }) => {
    await open(page, `dir=${dir}&theme=${theme}`);
    const thumbs = await page.locator("[data-part=switch] [data-slot=switch-thumb]").evaluateAll((elements) => elements.map((thumb) => {
      const [inner, outer] = [thumb.getBoundingClientRect(), thumb.parentElement!.getBoundingClientRect()];
      const isRtl = getComputedStyle(thumb).direction === "rtl";
      return { on: thumb.getAttribute("data-state") === "checked", fill: getComputedStyle(thumb).backgroundColor, start: isRtl ? outer.right - inner.right : inner.left - outer.left, end: isRtl ? inner.left - outer.left : outer.right - inner.right };
    }));
    expect(thumbs).toHaveLength(8);
    for (const { on, start, end } of thumbs) expect(on ? end : start).toBeCloseTo(2, 1);
    expect(new Set(thumbs.filter(({ on }) => !on).map(({ fill }) => fill)).size).toBe(1);
  });
}

test("a command with a description has room above and below its text", async ({ page }) => {
  await open(page);
  const gaps = await page.getByRole("option", { name: "Invoices" }).evaluate((row) => {
    const [outer, text] = [row.getBoundingClientRect(), row.querySelector("[data-slot=option-text]")!.getBoundingClientRect()];
    return [text.top - outer.top, outer.bottom - text.bottom];
  });
  expect(gaps).toEqual([4, 4]);
});

test("radio cards stand side by side, equally wide, and stack in a narrow place", async ({ page }) => {
  await open(page);
  const cards = page.getByRole("radiogroup", { name: "Plans beside each other" }).locator("[data-slot=radio-card]");
  const boxes = () => cards.evaluateAll((elements) => elements.map((card) => { const { x, y, width } = card.getBoundingClientRect(); return { x, y, width }; }));
  const wide = await boxes();
  expect(new Set(wide.map(({ y }) => y)).size).toBe(1);
  expect(Math.max(...wide.map(({ width }) => width)) - Math.min(...wide.map(({ width }) => width))).toBeLessThan(1);
  await page.setViewportSize({ width: 320, height: 800 });
  const narrow = await boxes();
  expect(new Set(narrow.map(({ x }) => x)).size).toBe(1);
  expect(new Set(narrow.map(({ y }) => y)).size).toBe(3);
});
