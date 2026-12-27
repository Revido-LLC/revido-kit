import { expect, test, type Page } from "./test";

/** jsdom has no real press, blur and click order, so opening and dismissing a Select is proven in a browser. */
const trigger = (page: Page) => page.locator('button[aria-haspopup="listbox"]');
const list = (page: Page) => page.getByRole("listbox");

test.beforeEach(async ({ page }) => { await page.goto("/select-dismiss.html"); });

test("opens again after another control dismissed it", async ({ page }) => {
  // Positions, not locators: an open list marks the rest of the page as covered for pointer checks.
  const other = (await page.getByText("Other control").boundingBox())!;
  const box = (await trigger(page).boundingBox())!;
  const pressTrigger = () => page.mouse.click(box.x + 20, box.y + box.height / 2, { delay: 60 });
  await pressTrigger();
  await expect(list(page)).toBeVisible();
  await page.mouse.click(other.x + 4, other.y + 4, { delay: 60 });
  await expect(list(page)).toBeHidden();
  // The very next press: a stale outside press from the dismissal used to close the list again on release.
  await pressTrigger();
  await page.waitForTimeout(250);
  await expect(list(page)).toBeVisible();
});

test("opens again after an outside press that never became a click", async ({ page }) => {
  const other = (await page.getByText("Other control").boundingBox())!;
  const box = (await trigger(page).boundingBox())!;
  const pressTrigger = () => page.mouse.click(box.x + 20, box.y + box.height / 2, { delay: 60 });
  await pressTrigger();
  await expect(list(page)).toBeVisible();
  // Starting a native drag ends in no click; swallowing this one leaves the same state behind.
  await page.evaluate(() => window.addEventListener("click", (event) => event.stopImmediatePropagation(), { capture: true, once: true }));
  await page.mouse.click(other.x + 4, other.y + 4, { delay: 60 });
  // Nothing was pressed, so the list stays; the next real press closes it.
  await page.mouse.click(other.x + 4, other.y + 4, { delay: 60 });
  await expect(list(page)).toBeHidden();
  await pressTrigger();
  await page.waitForTimeout(250);
  await expect(list(page)).toBeVisible();
});

test("closes with a second click on its trigger and with a press on empty space", async ({ page }) => {
  const box = (await trigger(page).boundingBox())!;
  const press = () => page.mouse.click(box.x + 20, box.y + box.height / 2);
  await press();
  await expect(list(page)).toBeVisible();
  await press();
  await expect(list(page)).toBeHidden();
  await press();
  await expect(list(page)).toBeVisible();
  await page.mouse.click(700, 500);
  await expect(list(page)).toBeHidden();
});

test("a press outside only closes the list, and the next one reaches what is there @webkit", async ({ page }) => {
  await trigger(page).click();
  await expect(list(page)).toBeVisible();
  const row = (await page.getByTestId("Row").boundingBox())!;
  const pressRow = () => page.mouse.click(row.x + row.width - 8, row.y + 8);
  await pressRow();
  await expect(list(page)).toBeHidden();
  await expect(page.getByTestId("Row")).toHaveText("Row: 0");
  await pressRow();
  await expect(page.getByTestId("Row")).toHaveText("Row: 3");
});

test("in a popover in a sheet, a press outside closes one layer at a time @webkit", async ({ page }) => {
  await page.getByRole("button", { name: "Open sheet" }).click();
  await page.getByRole("button", { name: "Open popover" }).click();
  const inner = (await page.getByTestId("Inner").boundingBox())!;
  const sheet = page.getByRole("heading", { name: "Sheet" });
  await page.getByRole("button", { name: /Unit/ }).click();
  await expect(list(page)).toBeVisible();
  await page.mouse.click(inner.x + inner.width - 8, inner.y + 6);
  await expect(list(page)).toBeHidden();
  await expect(page.getByTestId("Inner")).toHaveText("Inner: 0");
  await page.getByRole("button", { name: /Unit/ }).click();
  await page.getByRole("option", { name: "US dollar" }).click();
  await expect(page.getByRole("button", { name: /Unit/ })).toContainText("US dollar");
  await expect(list(page)).toBeHidden();
  await page.getByRole("button", { name: /Unit/ }).click();
  await page.keyboard.press("Escape");
  await expect(list(page)).toBeHidden();
  await expect(page.getByTestId("Inner")).toBeVisible();
  await expect(page.getByRole("button", { name: /Unit/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("Inner")).toBeHidden();
  await expect(sheet).toBeVisible();
});

test.describe("touch", () => {
  test.use({ hasTouch: true });
  test("a second tap on the trigger closes it", async ({ page }) => {
    const box = (await trigger(page).boundingBox())!;
    const tap = () => page.touchscreen.tap(box.x + 20, box.y + box.height / 2);
    await tap();
    await expect(list(page)).toBeVisible();
    await tap();
    await page.waitForTimeout(250);
    await expect(list(page)).toBeHidden();
    await tap();
    await expect(list(page)).toBeVisible();
  });
});

// Opening again while the last one still fades out keeps the same content, so nothing gives it focus on its own.
for (const [name, trigger, inside] of [["Select", /Currency/, "listbox"], ["Menu", "Actions", "menu"], ["Popover", "Details", "dialog"]] as const) {
  test(`a ${name} opened again while it closes has focus and closes with Escape @webkit`, async ({ page }) => {
    await page.addStyleTag({ content: "[data-exiting] { animation-duration: 1.5s !important; transition-duration: 1.5s !important; }" });
    const box = (await page.getByRole("button", { name: trigger }).boundingBox())!;
    const press = () => page.mouse.click(box.x + 20, box.y + box.height / 2);
    const layer = page.getByRole(inside);
    const hasFocus = () => layer.evaluate((el) => el.contains(document.activeElement));
    await press();
    await expect.poll(hasFocus).toBe(true);
    // Closing halfway through the opening is over too soon to press in.
    await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-exiting]").first()).toBeAttached();
    await press();
    await expect.poll(hasFocus).toBe(true);
    await expect(page.locator("[data-exiting]")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(layer).toBeHidden();
  });
}
