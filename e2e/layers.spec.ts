import { test, expect } from "@playwright/test";

/**
 * Layer order can only be proven in a real render: a popover that portals to the page root
 * (the editor's format bar) must still paint above the modal panel it was opened from.
 */
test("the editor's format bar is on top of the modal panel it opens from", async ({ page }) => {
  await page.goto("/?layers");
  const text = page.getByText("Shoppers re-enter their card on every order.");
  await expect(text).toBeVisible();
  await text.click({ clickCount: 3 });
  const bar = page.getByRole("dialog", { name: "Text formatting" }).or(page.locator('[aria-label="Text formatting"]')).first();
  await expect(bar).toBeVisible();
  const onTop = await bar.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const points = [[r.left + 8, r.top + r.height / 2], [r.left + r.width / 2, r.top + r.height / 2], [r.right - 8, r.top + r.height / 2]];
    return points.every(([x, y]) => el.contains(document.elementFromPoint(x, y)));
  });
  expect(onTop, "format bar is the topmost element across its whole width").toBe(true);
});

