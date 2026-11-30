import { test, expect, type Page } from "@playwright/test";

/**
 * The bar's promise is layout: one row of the --header-height token at every phone width, the title truncating
 * with its count beside it, trailing controls at the end, 44px touch targets. None of that is visible to jsdom.
 */
const WIDTHS = [320, 360, 390, 430, 768, 1280] as const;

async function load(page: Page, width: number, extra = "") {
  await page.setViewportSize({ width, height: 400 });
  await page.goto(`/pagebar.html?x=1${extra}`);
  await expect(page.getByRole("banner")).toBeVisible();
}

for (const width of WIDTHS) {
  test(`one stable row with the count beside the title at ${width}px`, async ({ page }) => {
    await load(page, width);
    const bar = (await page.getByRole("banner").boundingBox())!;
    const header = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 44);
    // The bar's border is 1px; its row is the token height, never two rows.
    expect(Math.round(bar.height), `bar height at ${width}px`).toBeLessThanOrEqual(header + 1);
    const title = (await page.getByRole("heading", { name: "Invoices", level: 1 }).boundingBox())!;
    const count = (await page.locator('[data-slot="page-bar-count"]').boundingBox())!;
    expect(Math.abs(title.y + title.height / 2 - (count.y + count.height / 2)), "count shares the title's line").toBeLessThan(4);
    expect(count.x).toBeGreaterThanOrEqual(title.x + title.width - 1);
    expect(count.x - (title.x + title.width), "count hugs the title").toBeLessThan(16);
    const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: innerWidth }));
    expect(doc.scroll, "no sideways page scroll").toBeLessThanOrEqual(doc.inner);
    // Trailing controls end at the inline end of the bar (24px gutter from md, 16px below).
    const last = (await page.getByRole("banner").getByRole("button").last().boundingBox())!;
    expect(width - (last.x + last.width)).toBeLessThanOrEqual(width >= 768 ? 28 : 20);
  });
}

test("the title truncates with an ellipsis and keeps its full text", async ({ page }) => {
  await load(page, 320, "&title=Invoices%20and%20credit%20notes%20for%20all%20clients");
  const heading = page.getByRole("heading", { level: 1 });
  expect(await heading.evaluate((el) => ({ over: el.scrollWidth > el.clientWidth, overflow: getComputedStyle(el).textOverflow }))).toEqual({ over: true, overflow: "ellipsis" });
  await expect(heading).toHaveAttribute("title", "Invoices and credit notes for all clients");
  const count = (await page.locator('[data-slot="page-bar-count"]').boundingBox())!;
  expect(count.x + count.width, "the count stays inside the bar").toBeLessThanOrEqual(320);
});

test("optional controls leave by priority as the bar narrows, essential ones stay", async ({ page }) => {
  const visible = async () => page.getByRole("banner").getByRole("button").evaluateAll((buttons) => buttons.filter((b) => b.getBoundingClientRect().width > 0).map((b) => b.getAttribute("aria-label")));
  await load(page, 1280);
  expect(await visible()).toEqual(expect.arrayContaining(["Search", "Rev", "Notifications", "Account menu"]));
  await load(page, 390);
  const phone = await visible();
  expect(phone).toEqual(expect.arrayContaining(["Search", "Notifications", "Account menu"]));
  expect(phone).not.toContain("Rev");
  await load(page, 320);
  const small = await visible();
  expect(small).toEqual(expect.arrayContaining(["Notifications", "Account menu"]));
  expect(small).not.toContain("Search");
});

test("keyboard order follows reading order: menu, back, trailing controls", async ({ page }) => {
  await load(page, 390);
  const order = await page.getByRole("banner").locator("button, a[href]").evaluateAll((items) => items.filter((item) => item.getBoundingClientRect().width > 0).map((item) => item.getAttribute("aria-label")));
  expect(order).toEqual(["Open menu", "Back to Billing", "Search", "Notifications", "Account menu", "New invoice", "More page actions"]);
});

test("RTL mirrors the bar", async ({ page }) => {
  await load(page, 390, "&rtl");
  const menu = (await page.getByRole("button", { name: "Open menu" }).boundingBox())!;
  const account = (await page.getByRole("button", { name: "Account menu" }).boundingBox())!;
  expect(menu.x).toBeGreaterThan(account.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 400 } });
  test("every bar control can be hit 20px from its centre (44px target) at 390px", async ({ page }) => {
    await page.goto("/pagebar.html?x=1");
    const buttons = page.getByRole("banner").getByRole("button");
    const count = await buttons.count();
    expect(count).toBeGreaterThanOrEqual(5);
    for (let index = 0; index < count; index++) {
      const hit = await buttons.nth(index).evaluate((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0) return null;
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const owns = (x: number, y: number) => { const at = document.elementFromPoint(x, y); return at === el || el.contains(at); };
        return { label: el.getAttribute("aria-label"), above: owns(cx, cy - 20), below: owns(cx, cy + 20), height: r.height };
      });
      if (!hit) continue;
      expect(hit.above && hit.below, `${hit.label} is hittable 20px above and below its centre (a 44px target)`).toBe(true);
    }
  });
});

test("the old className overrides still work: nothing breaks if an app keeps them", async ({ page }) => {
  await load(page, 390, "&legacy=1");
  const doc = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: innerWidth }));
  expect(doc.scroll).toBeLessThanOrEqual(doc.inner);
  await expect(page.getByRole("heading", { name: "Invoices" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible();
});

test("the toolbar keeps search flexing with the filter and actions on one row at 390px and 320px", async ({ page }) => {
  for (const width of [390, 320]) {
    await load(page, width);
    const search = (await page.getByRole("searchbox", { name: "Search invoices" }).boundingBox())!;
    const filter = (await page.getByRole("button", { name: "Filter" }).boundingBox())!;
    const exportButton = (await page.getByRole("button", { name: "Export" }).last().boundingBox())!;
    expect(Math.abs(search.y - filter.y), `search and filter share a row at ${width}px`).toBeLessThan(12);
    expect(exportButton.x + exportButton.width, "actions at the end edge").toBeGreaterThan(width - 24);
    expect(search.width, "search takes the free width").toBeGreaterThan(100);
    expect(filter.width, "filter is icon only on phones").toBeLessThan(50);
  }
});
