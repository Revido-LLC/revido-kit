import { expect, test, type Locator, type Page } from "@playwright/test";

// Floating layers opened inside a right Sheet are portaled into its fixed panel. They must flip/shift to stay inside the
// viewport AND the panel, and cap their width to the space available (a 544px Filter popover in a 480px drawer, a
// 390px phone). Each case opens one overlay with its trigger at the panel's end edge and checks its box.

type Box = { x: number; y: number; width: number; height: number };
const PAD = 1; // sub-pixel rounding tolerance

async function box(locator: Locator): Promise<Box> {
  const found = await locator.boundingBox();
  if (!found) throw new Error("overlay has no box");
  return found;
}
async function open(page: Page, viewport: { width: number; height: number }, query = "") {
  await page.setViewportSize(viewport);
  await page.goto(`/overlay-placement.html${query}`);
  await expect(page.locator('[data-slot="sheet-panel"]')).toBeVisible();
  await page.waitForTimeout(200);
}
async function expectInside(page: Page, overlay: Locator) {
  await expect(overlay).toBeVisible();
  await page.waitForTimeout(250);
  const inner = await box(overlay);
  const panel = await box(page.locator('[data-slot="sheet-panel"]'));
  const viewport = page.viewportSize()!;
  expect(inner.x).toBeGreaterThanOrEqual(-PAD);
  expect(inner.y).toBeGreaterThanOrEqual(-PAD);
  expect(inner.x + inner.width).toBeLessThanOrEqual(viewport.width + PAD);
  expect(inner.y + inner.height).toBeLessThanOrEqual(viewport.height + PAD);
  expect(inner.x).toBeGreaterThanOrEqual(panel.x - PAD);
  expect(inner.x + inner.width).toBeLessThanOrEqual(panel.x + panel.width + PAD);
}

const CASES = [
  { name: "desktop lg drawer", viewport: { width: 1440, height: 900 }, query: "?size=lg" },
  { name: "narrow drawer (sm)", viewport: { width: 1440, height: 900 }, query: "?size=sm" },
  { name: "tablet", viewport: { width: 820, height: 1000 }, query: "?size=lg" },
  { name: "phone", viewport: { width: 390, height: 844 }, query: "?size=lg" },
  { name: "desktop, triggers at the drawer's start edge", viewport: { width: 1440, height: 900 }, query: "?size=lg&align=start" },
  { name: "phone, triggers at the drawer's start edge", viewport: { width: 390, height: 844 }, query: "?size=lg&align=start" },
];

test("a drawer opened over a scrolled page still places layers inside the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 700 });
  await page.goto("/overlay-placement.html?size=lg");
  await page.evaluate(() => { document.body.style.minHeight = "3000px"; window.scrollTo(0, 400); });
  await page.getByRole("button", { name: "Filter" }).click();
  await expectInside(page, page.getByRole("dialog", { name: "Add filter" }));
});

test("a wide popover is narrower than its design width when the drawer is narrower", async ({ page }) => {
  await open(page, { width: 1440, height: 900 }, "?size=sm");
  await page.getByRole("button", { name: "Filter" }).click();
  const popover = page.getByRole("dialog", { name: "Add filter" });
  await expect(popover).toBeVisible();
  const panel = await box(page.locator('[data-slot="sheet-panel"]'));
  expect((await box(popover)).width).toBeLessThanOrEqual(panel.width - 24 + PAD);
});

for (const c of CASES) {
  test.describe(c.name, () => {
    test("Filter popover stays inside the viewport and drawer", async ({ page }) => {
      await open(page, c.viewport, c.query);
      await page.getByRole("button", { name: "Filter" }).click();
      await expectInside(page, page.getByRole("dialog", { name: "Add filter" }));
    });
    test("DatePicker calendar stays inside the viewport and drawer", async ({ page }) => {
      await open(page, c.viewport, c.query);
      await page.getByRole("button", { name: "Calendar" }).click();
      await expectInside(page, page.locator('[data-slot="popover"], [role="dialog"]').filter({ has: page.getByRole("grid") }).last());
    });
    test("Add line menu stays inside the viewport and drawer", async ({ page }) => {
      await open(page, c.viewport, c.query);
      await page.getByRole("button", { name: "Add line" }).click();
      await expectInside(page, page.locator('[data-slot="menu-popover"]'));
    });
    test("Select list stays inside the viewport and drawer", async ({ page }) => {
      await open(page, c.viewport, c.query);
      await page.getByRole("button", { name: /Currency/ }).click();
      await expectInside(page, page.getByRole("listbox").locator("xpath=ancestor::*[contains(@class,'z-popover')][1]"));
    });
  });
}
