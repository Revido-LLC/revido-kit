import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test, type Locator, type Page } from "./test";

const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
async function open(page: Page, part: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`/screen-parts.html?part=${part}`);
}
const box = async (locator: Locator) => (await locator.boundingBox())!;
async function violations(page: Page, rule: string) {
  await page.evaluate(axe);
  return page.evaluate(async (id) => (await (window as unknown as { axe: { run: (root: Document, options: object) => Promise<{ violations: { nodes: { html: string }[] }[] }> } }).axe.run(document, { runOnly: { type: "rule", values: [id] } })).violations.flatMap(({ nodes }) => nodes.map(({ html }) => html)), rule);
}
/** How high the area is that reaches this element, straight through its middle. */
const pressHeight = (locator: Locator) => locator.evaluate((element) => {
  const { left, width, top, bottom } = element.getBoundingClientRect();
  let height = 0;
  for (let y = top - 30.25; y < bottom + 30; y += 0.5) if (element.contains(document.elementFromPoint(left + width / 2, y))) height += 0.5;
  return height;
});

for (const dir of ["ltr", "rtl"]) {
  test(`the headings of a grouped table start where its cells do, ${dir}`, async ({ page }) => {
    await open(page, `table&theme=dark&dir=${dir}`);
    for (const table of await page.locator('[data-slot="data-table"]').all()) {
      const start = (cell: Locator) => cell.evaluate((element) => getComputedStyle(element).paddingInlineStart);
      expect(await start(table.locator('[data-slot="data-table-group"] td').first())).toBe(await start(table.locator('tbody tr:not([data-slot])').first().locator("> *").first()));
    }
    // In dark a heading is a step above its rows, not darker than the page.
    const lightness = (locator: Locator) => locator.evaluate((element) => Number(/oklch\(([\d.]+)/.exec(getComputedStyle(element).backgroundColor)![1]));
    expect(await lightness(page.locator('[data-slot="data-table-group"] td').first())).toBeGreaterThan(await lightness(page.locator('tbody tr:not([data-slot])').first()));
  });
}

test("the title column names the rows of a wide table too", async ({ page }) => {
  await open(page, "table&named=1");
  await expect(page.getByRole("grid", { name: "Visits", exact: true }).getByRole("rowheader")).toHaveText(["Ada Jansen", "Bo Peters", "Cy Visser"]);
});

test("a loading table has no empty row headers", async ({ page }) => {
  await open(page, "loading");
  expect(await violations(page, "empty-table-header")).toEqual([]);
});

test("a centered AuthLayout is one column", async ({ page }) => {
  await open(page, "auth&centered=1");
  const [intro, content] = [await box(page.locator('[data-slot="auth-layout-intro"]')), await box(page.locator('[data-slot="auth-layout-content"]'))];
  expect(content.x).toBe(intro.x);
  expect(content.y).toBeGreaterThan(intro.y + intro.height);
  expect(content.x + content.width / 2).toBeCloseTo(640, 0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });

  test("a button, a tab, a menu item and a checkbox are 44px high to press", async ({ page }) => {
    await open(page, "touch");
    for (const name of ["button", "tab", "checkbox", "group-first", "group-middle", "group-last"]) expect(await pressHeight(page.locator(`[data-hit="${name}"]`)), name).toBeGreaterThanOrEqual(44);
    expect((await box(page.locator('[data-hit="checkbox"]'))).height).toBe(20);
    await page.getByRole("button", { name: "Actions" }).tap();
    expect((await box(page.getByRole("menuitem", { name: "Rename" }))).height).toBe(44);
  });

  for (const size of ["sm", "md", "record"]) {
    test(`a ${size} record fills the width`, async ({ page }) => {
      await open(page, `record&size=${size}`);
      const { x, width } = await box(page.locator('[data-slot="peek"]'));
      expect([x, width]).toEqual([12, 366]);
      await expect(page.locator('[data-slot="peek-resize"]')).toHaveCount(0);
    });
  }

  test("a calendar fills its dialog, and its days spread over it", async ({ page }) => {
    await open(page, "calendar&size=md");
    const calendar = page.locator('[data-slot="calendar"]');
    expect((await box(calendar.locator("table"))).width).toBe((await box(calendar)).width);
  });

  test("the band of a wide range has no gaps", async ({ page }) => {
    await open(page, "range");
    const [monday, tuesday] = [await box(page.locator('[data-slot="calendar-cell"]', { hasText: /^13$/ })), await box(page.locator('[data-slot="calendar-cell"]', { hasText: /^14$/ }))];
    expect(monday.width).toBeGreaterThan(40);
    expect(monday.x + monday.width).toBeCloseTo(tuesday.x, 0);
  });
});

for (const [width, name] of [[390, "phone"], [1280, "desktop"]] as const) {
  test(`a long record title is there in full on a ${name}, with Close on its first line`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, "record&long=1");
    const title = page.getByRole("dialog").getByRole("heading");
    expect(await title.evaluate((element) => element.scrollWidth <= element.clientWidth && getComputedStyle(element).textOverflow !== "ellipsis")).toBe(true);
    const firstLine = await title.evaluate((element) => { const range = document.createRange(); range.selectNodeContents(element); const { top, height } = range.getClientRects()[0]!; return top + height / 2; });
    const close = await box(page.getByRole("button", { name: "Close" }));
    expect(Math.abs(close.y + close.height / 2 - firstLine)).toBeLessThanOrEqual(1);
  });
}

test("the resize handle is part of the dialog, and still resizes at its edge", async ({ page }) => {
  await open(page, "record");
  const handle = page.getByRole("dialog").getByRole("separator", { name: "Resize peek" });
  expect(await violations(page, "region")).toEqual([]);
  const before = await box(page.locator('[data-slot="peek"]'));
  const grip = await box(handle);
  expect(Math.abs(grip.x + grip.width / 2 - before.x)).toBeLessThanOrEqual(1);
  await page.mouse.move(before.x + 1, 400);
  await page.mouse.down();
  await page.mouse.move(before.x - 79, 400);
  await page.mouse.up();
  expect((await box(page.locator('[data-slot="peek"]'))).width).toBeCloseTo(before.width + 80, 0);
  await handle.press("ArrowRight");
  expect((await box(page.locator('[data-slot="peek"]'))).width).toBeCloseTo(before.width + 56, 0);
});

test("the first part of the day stands as far from the label as the next part from the first", async ({ page }) => {
  await open(page, "times");
  const label = await box(page.locator('[data-slot="field-label"]'));
  const morning = await box(page.getByText("Morning", { exact: true }));
  expect(morning.y - label.y - label.height).toBe(16);
});

for (const part of ["calendar", "sidebar"]) {
  test(`the buttons of the ${part} say what they show`, async ({ page }) => {
    await open(page, part);
    expect(await violations(page, "label-content-name-mismatch")).toEqual([]);
  });
}

test("a question whose work fails stays open, says so and can be tried again", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await open(page, "confirm");
  await page.getByRole("button", { name: "Delete visit" }).click();
  const question = page.getByRole("alertdialog");
  const confirm = question.getByRole("button", { name: "Delete" });
  await confirm.click();
  await expect(question.getByRole("alert")).toHaveText("Couldn't complete the action. Try again.");
  await expect(confirm).toBeEnabled();
  await expect(confirm).toBeFocused();
  await confirm.click();
  await expect(page.locator("output")).toHaveText("2");
  await expect(question.getByRole("alert")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("toasts keep their styles under a Content-Security-Policy with a nonce", async ({ page }) => {
  await page.route("**/screen-parts.html*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replace("<head>", '<head><meta property="csp-nonce" nonce="kit">').replaceAll("<script", '<script nonce="kit"'),
      headers: { ...response.headers(), "content-security-policy": "style-src 'self' 'nonce-kit'; style-src-attr 'unsafe-inline'" },
    });
  });
  await open(page, "toast");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved")).toBeVisible();
  expect(await page.locator("[data-sonner-toaster]").evaluate((element) => getComputedStyle(element).position)).toBe("fixed");
});
