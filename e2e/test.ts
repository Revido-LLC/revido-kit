import { test as base, type Page } from "@playwright/test";

export { expect, type Locator, type Page } from "@playwright/test";

/** Waits until the page shows the Kit's font. A page of the test's own (`context.newPage()`) has to ask for it. */
export async function waitForFont(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const deadline = performance.now() + 10_000;
    // The rule arrives with the page's styles; until then there is nothing to load.
    while (!(await document.fonts.load('1em "Inter Variable"')).length) {
      if (performance.now() > deadline) throw new Error("This page has no Inter Variable font: import the fixtures' style.css.");
      await frame();
    }
    // Size observers answer the swap in the frame after it.
    await frame();
    await frame();
  });
}

/**
 * Playwright's `test`, with a page that has the Kit's font once `goto` returns. The font swaps in after the page has loaded, and its other
 * widths can wrap a line or move a caret, so a test that measures earlier sees whichever font happened to be there.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      await waitForFont(page);
      return response;
    };
    await use(page);
  },
});
