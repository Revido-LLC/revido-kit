import { test as base } from "@playwright/test";

export { expect, type Locator, type Page } from "@playwright/test";

/**
 * Playwright's `test`, with a page that has the Kit's font once `goto` returns. The font swaps in after the page has loaded, and its other
 * widths can wrap a line or move a caret, so a test that measures earlier sees whichever font happened to be there.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      await page.evaluate(async () => {
        const frame = () => new Promise((done) => requestAnimationFrame(done));
        // The rule arrives with the page's styles; until then there is nothing to load.
        while (!(await document.fonts.load('1em "Inter Variable"')).length) await frame();
        // Size observers answer the swap in the frame after it.
        await frame();
        await frame();
      });
      return response;
    };
    await use(page);
  },
});
