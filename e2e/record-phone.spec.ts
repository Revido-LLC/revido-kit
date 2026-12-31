import { test, expect, type Page } from "./test";

const open = async (page: Page, query: string, width = 390, height = 844) => {
  await page.setViewportSize({ width, height });
  await page.goto(`/record-phone.html?${query}`);
  await page.waitForSelector("main > *");
  // A record fills the place it is given; here that is the screen.
  if (query.startsWith("part=drawer")) await page.addStyleTag({ content: "main { height: 100dvh; display: flex; flex-direction: column }" });
};
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe("a record on a phone", () => {
  test("shows the way up and the whole name, and keeps the decision in reach", async ({ page }) => {
    await open(page, "part=drawer&longtitle");
    expect(await sideways(page)).toBe(0);
    const header = page.locator('[data-slot="record-header"]');
    await expect(header.getByRole("link")).toHaveText(["Acme Mobile App"]);
    await expect(page.locator('[data-slot="record-identity"]')).toContainText("REQ-");
    await expect(page.locator('[data-slot="record-identity"] [data-slot="badge"]')).toHaveText("Client request");
    const dock = page.locator('[data-slot="record-dock"]');
    const buttons = dock.getByRole("button");
    await expect(buttons).toHaveCount(2);
    const [dockBox, first, second] = await Promise.all([dock.boundingBox(), buttons.nth(0).boundingBox(), buttons.nth(1).boundingBox()]);
    expect(Math.round(dockBox!.y + dockBox!.height)).toBeLessThanOrEqual(844);
    // Side by side, as wide as each other and high enough for a thumb.
    expect([Math.round(second!.y - first!.y), Math.round(second!.width - first!.width)]).toEqual([0, 0]);
    expect(first!.height).toBeGreaterThanOrEqual(40);
  });

  test("names the record in the toolbar once its title is out of sight, and starts the next one at its top", async ({ page }) => {
    await open(page, "part=drawer", 390, 500);
    const scroll = page.locator('[data-slot="record-scroll"]');
    const passed = page.locator('[data-slot="record-toolbar-title"]');
    await expect(passed).toHaveCount(0);
    await scroll.evaluate((node) => { node.scrollTop = 400; });
    await expect(passed).toHaveText("Login page feedback");
    await page.getByRole("button", { name: "Next record" }).click();
    await expect.poll(() => scroll.evaluate((node) => node.scrollTop)).toBe(0);
    await expect(passed).toHaveCount(0);
  });

  test("folds names that do not fit into the menu instead of cutting them", async ({ page }) => {
    await open(page, "part=drawer&w=520", 1280);
    const crumbs = page.getByRole("navigation", { name: "Breadcrumbs" });
    await expect(crumbs).toBeVisible();
    const cut = await crumbs.locator("li a span, li [aria-current] span").evaluateAll((nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth + 1 && node.clientWidth < 24).length);
    expect(cut).toBe(0);
    await expect(crumbs).toContainText("REQ-1042");
  });
});

test.describe("a table on a phone", () => {
  test("keeps blocks, labels and dots on one line, with controls beside the title", async ({ page }) => {
    await open(page, "part=real");
    const row = page.getByRole("row", { name: /Move to the new build/ });
    const box = async (place: string) => Promise.all((await row.locator(`[data-narrow=${place}]:visible`).all()).map(async (cell) => (await cell.boundingBox())!));
    const [[lead], [title], [end], meta] = [await box("lead"), await box("title"), await box("end"), await box("meta")];
    expect(lead!.x + lead!.width).toBeLessThanOrEqual(title!.x);
    expect(title!.x + title!.width).toBeLessThanOrEqual(end!.x);
    expect(end!.y).toBeLessThan(title!.y + title!.height);
    // The empty role takes no place. Status, type and points stand beside each other, each one line high.
    expect(meta).toHaveLength(3);
    for (const cell of meta) {
      expect(cell.height).toBeLessThanOrEqual(26);
      expect(cell.y).toBeGreaterThanOrEqual(title!.y + title!.height);
    }
    expect(Math.max(...meta.map(({ y }) => y)) - Math.min(...meta.map(({ y }) => y))).toBeLessThan(4);
    const marks = await row.locator("[data-narrow=meta]:visible").evaluateAll((cells) => cells.map((cell) => [getComputedStyle(cell, "::before").content, getComputedStyle(cell, "::after").content].map((text) => text.split(" /")[0])));
    expect(marks).toEqual([["none", '"·"'], ["none", '"·"'], ['"Points"', "none"]]);
  });

  test("is a list: no sideways scrolling, one tap area per row, and sorting above it", async ({ page }) => {
    await open(page, "part=table");
    expect(await sideways(page)).toBe(0);
    const table = page.getByRole("grid", { name: "Open work" });
    const row = table.getByRole("row", { name: /Move to the new build/ });
    const [box, title, status] = await Promise.all([row.boundingBox(), row.getByRole("link").boundingBox(), row.locator('[data-slot="badge"]').boundingBox()]);
    // The status stands beside the title, not under it.
    expect(Math.abs(title!.y + title!.height / 2 - (status!.y + status!.height / 2))).toBeLessThanOrEqual(3);
    expect(status!.x + status!.width).toBeLessThanOrEqual(box!.x + box!.width);
    // A tap beside the text opens the row too.
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height - 6);
    await expect(page).toHaveURL(/#record$/);
    await page.locator('[data-slot="data-table-narrow-bar"]').getByRole("button").click();
    await page.getByRole("menuitemradio", { name: "Title" }).click();
    await expect(table.getByRole("rowheader").first()).toHaveText("Accessibility audit");
  });

  test("keeps its columns when it is wide or asked to", async ({ page }) => {
    await open(page, "part=table", 1280);
    await expect(page.getByRole("columnheader", { name: "Project" })).toBeVisible();
    await expect(page.locator('[data-slot="data-table-narrow-bar"]')).toBeHidden();
    await open(page, "part=table&scroll");
    expect(await page.locator('[data-slot="data-table-scroll"]').evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
    expect(await sideways(page)).toBe(0);
  });
});

for (const width of [320, 390, 600]) {
  test(`footers keep their buttons side by side and inside at ${width}px`, async ({ page }) => {
    await open(page, `part=footers&w=${width}`, Math.max(width, 390));
    const row = (name: string) => page.locator(`[data-case="${name}"]`).evaluate((frame) => {
      const box = frame.getBoundingClientRect();
      return [...frame.querySelectorAll("button")].map((button) => { const { x, y, right } = button.getBoundingClientRect(); return { x: Math.round(x - box.x), y: Math.round(y - box.y), end: Math.round(box.right - right) }; });
    });
    const two = await row("two");
    expect(two[0]!.y).toBe(two[1]!.y);
    // A record and a dialog end in the same way.
    const dialog = await row("dialog");
    expect(dialog[0]!.y).toBe(dialog[1]!.y);
    for (const name of ["two", "dialog", "one", "leading", "hint", "long", "long-dialog", "failed"]) {
      for (const button of await row(name)) expect(Math.min(button.x, button.end), `${name} ${JSON.stringify(button)}`).toBeGreaterThanOrEqual(12);
    }
  });
}

test("a narrow message reads title, text, then its buttons", async ({ page }) => {
  await open(page, "part=callouts", 340, 1600);
  for (const name of ["stack", "dismiss", "banner"]) {
    const [body, actions] = await page.locator(`[data-case="${name}"]`).evaluate((box) => ["callout-body", "callout-actions"].map((slot) => { const { top, bottom } = box.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect(); return { top, bottom }; }));
    expect(actions!.top, name).toBeGreaterThanOrEqual(body!.bottom);
  }
});
