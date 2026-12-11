import { test, expect } from "@playwright/test";

/** A drawer's breadcrumb is one line at any width, whatever the app passes: plain text is cut with an ellipsis, never wrapped under the navigation. */
test("a plain-text breadcrumb stays on one line in a narrow drawer", async ({ page }) => {
  await page.goto("/?drawer-breadcrumb");
  const crumb = page.locator('[data-fixture="plain-breadcrumb"]');
  const measured = await crumb.evaluate((el) => {
    const style = getComputedStyle(el);
    return { height: el.getBoundingClientRect().height, lineHeight: parseFloat(style.lineHeight), overflowing: el.scrollWidth > el.clientWidth, ellipsis: style.textOverflow };
  });
  expect(measured.height, "one line").toBeLessThanOrEqual(measured.lineHeight + 1);
  expect(measured.overflowing, "the long name is cut, not wrapped").toBe(true);
  expect(measured.ellipsis).toBe("ellipsis");
});
