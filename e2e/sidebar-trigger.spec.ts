import { expect, test, type Locator } from "./test";

// A sidebar row that opens a popover or a menu, on the page of app-frame.spec.ts.

const at = async (locator: Locator) => (await locator.boundingBox())!;
/** The popup starts at the row, or 12px from the viewport's edge, and sits 6px above it. */
async function expectAnchored(row: Locator, popup: Locator) {
  await expect(popup).toBeVisible();
  await expect.poll(async () => Math.abs((await at(popup)).x - (await at(row)).x)).toBeLessThanOrEqual(4);
  // It grows from the row, so the distance is only right once it is open.
  await expect.poll(async () => {
    const [a, b] = [await at(row), await at(popup)];
    return Math.round(a.y - (b.y + b.height));
  }).toBe(6);
}

for (const query of ["?sheet", "?sheet&rail"]) {
  test(`opens by mouse and keyboard, on its row, and gives the focus back (${query})`, async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 700 });
    await page.goto(`/app-frame.html${query}`);
    const row = page.getByRole("button", { name: "Notifications 3 unread" });
    const popover = page.locator('[data-slot="popover"]');
    await expect(row).toHaveAttribute("aria-haspopup", "dialog");
    await expect(row.locator('[data-slot="count-chip"]')).toBeVisible();

    await row.click();
    await expectAnchored(row, popover);
    // The popup hides the page from assistive technology, the row with it, so look at the element itself.
    await expect(page.locator('[data-slot="sidebar-item"][aria-expanded="true"]')).toHaveCount(1);
    await page.mouse.click(800, 300);
    await expect(popover).toBeHidden();
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await expect(row).toBeFocused();

    for (const key of ["Enter", "Space"]) {
      await page.keyboard.press(key);
      await expect(popover).toBeVisible();
      await expect.poll(() => popover.evaluate((element) => element.contains(document.activeElement))).toBe(true);
      await page.keyboard.press("Escape");
      await expect(popover).toBeHidden();
      await expect(row).toBeFocused();
    }

    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Shortcuts" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Help" })).toBeFocused();
  });
}

test("names the row in a tooltip in the rail, out of the way of the popover", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await page.goto("/app-frame.html?sheet&rail");
  const row = page.locator('[data-slot="sidebar-item"]', { hasText: "Notifications" });
  // A first move, so the browser counts as used with a mouse; otherwise nothing shows on hover.
  await page.mouse.move(600, 300);
  await row.hover();
  await expect(page.getByRole("tooltip")).toHaveText("Notifications");
  await row.click();
  await expect(page.locator('[data-slot="popover"]')).toBeVisible();
  await expect(page.locator('[data-slot="tooltip"]')).toHaveCount(0);
});

test("a peeking sidebar stays while its row's popover is open", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await page.goto("/app-frame.html?sheet&rail");
  const panel = page.locator('[data-slot="sidebar-panel"]');
  await page.getByRole("button", { name: "Setup" }).click();
  await expect.poll(async () => (await at(panel)).width).toBe(220);
  const row = page.locator('[data-slot="sidebar-item"]', { hasText: "Notifications" });
  await row.click();
  await expectAnchored(row, page.locator('[data-slot="popover"]'));
  await page.mouse.move(700, 300);
  await page.waitForTimeout(400);
  expect((await at(panel)).width).toBe(220);
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-slot="popover"]')).toBeHidden();
  expect((await at(panel)).width).toBe(220);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await at(panel)).width).toBe(48);
});

test.describe("by touch", () => {
  test.use({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true });
  test("opens over the mobile sheet, which stays @webkit", async ({ page }) => {
    await page.goto("/app-frame.html?sheet");
    await page.getByRole("button", { name: "Open navigation" }).tap();
    const sheet = page.locator("[data-mobile]");
    const row = sheet.locator('[data-slot="sidebar-item"]', { hasText: "Notifications" });
    const popover = page.locator('[data-slot="popover"]');
    await row.tap();
    await expectAnchored(row, popover);
    await expect(sheet).toBeVisible();
    await popover.getByRole("button", { name: "Mark all read" }).tap();
    await page.touchscreen.tap(350, 100);
    await expect(popover).toBeHidden();
    await expect(sheet).toBeVisible();
    // An ordinary row still closes it.
    await sheet.locator('[data-slot="sidebar-item"]', { hasText: "Orders" }).tap();
    await expect(sheet).toBeHidden();
  });
});
