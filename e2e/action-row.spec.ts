import { test, expect, type Page } from "@playwright/test";

/** The row's promises are layout facts: order, alignment, wrapping and stacking can only be measured in a real render. */
const URL = (width: number, extra = "") => `/actionrow.html?width=${width}${extra}`;
const box = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!;

for (const rtl of [false, true]) {
  test(`primary is last and the row is end-aligned (${rtl ? "rtl" : "ltr"})`, async ({ page }) => {
    await page.goto(URL(480, rtl ? "&rtl" : ""));
    const row = await box(page, '[data-test="plain"]');
    const names = await page.locator('[data-test="plain"] button').allTextContents();
    expect(names, "DOM order: primary last even though it was written first").toEqual(["Cancel", "Save"]);
    const save = (await page.getByRole("button", { name: "Save" }).first().boundingBox())!;
    const cancel = (await page.getByRole("button", { name: "Cancel" }).first().boundingBox())!;
    if (rtl) {
      expect(Math.round(save.x - row.x), "primary touches the inline end (left in RTL)").toBe(0);
      expect(cancel.x).toBeGreaterThan(save.x);
    } else {
      expect(Math.round(row.x + row.width - (save.x + save.width)), "primary touches the inline end (right)").toBe(0);
      expect(cancel.x).toBeLessThan(save.x);
    }
    expect(Math.abs(cancel.y - save.y), "one row").toBeLessThan(1);
  });
}

test("the helper sits at the inline start and the actions at the end, on one line when they fit", async ({ page }) => {
  await page.goto(URL(480));
  const row = await box(page, '[data-test="row"]');
  const helper = await box(page, '[data-test="row"] [data-slot="action-row-helper"]');
  const save = (await page.locator('[data-test="row"]').getByRole("button", { name: "Save" }).boundingBox())!;
  expect(Math.round(helper.x - row.x)).toBe(0);
  expect(Math.round(row.x + row.width - (save.x + save.width))).toBe(0);
  expect(Math.abs(helper.y + helper.height / 2 - (save.y + save.height / 2))).toBeLessThan(12);
});

test("in a container narrower than 20rem the actions stack full width, primary last", async ({ page }) => {
  await page.goto(URL(280));
  const row = await box(page, '[data-test="plain"]');
  const cancel = (await page.locator('[data-test="plain"]').getByRole("button", { name: "Cancel" }).boundingBox())!;
  const save = (await page.locator('[data-test="plain"]').getByRole("button", { name: "Save" }).boundingBox())!;
  expect(Math.round(cancel.width)).toBe(Math.round(row.width));
  expect(Math.round(save.width)).toBe(Math.round(row.width));
  expect(save.y, "primary stacks below the others").toBeGreaterThan(cancel.y + cancel.height - 1);
  await page.goto(URL(480));
  const wide = (await page.locator('[data-test="plain"]').getByRole("button", { name: "Save" }).boundingBox())!;
  expect(wide.width, "side by side, buttons keep their own width").toBeLessThan(200);
});

test("with a helper, a narrow row puts the helper above the actions", async ({ page }) => {
  await page.goto(URL(280));
  const helper = await box(page, '[data-test="row"] [data-slot="action-row-helper"]');
  const first = (await page.locator('[data-test="row"] button').first().boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(helper.y + helper.height - 1);
});

test("CardFooter is an action row: right-aligned inside the card padding, primary last", async ({ page }) => {
  await page.goto(URL(480));
  const card = await box(page, '[data-test="card"]');
  const names = await page.locator('[data-test="card"] [data-slot="card-footer"] button').allTextContents();
  expect(names).toEqual(["Open Xero", "Create invoice"]);
  const create = (await page.getByRole("button", { name: "Create invoice" }).boundingBox())!;
  expect(Math.round(card.x + card.width - (create.x + create.width)), "24px card padding plus the 1px border").toBe(25);
});
