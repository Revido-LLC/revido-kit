import { expect, test, type Page } from "@playwright/test";

/**
 * DescriptionList's layout can only be proven in a real render: a container query that Tailwind drops, or a long value
 * that widens its column, leaves the markup unchanged. The list answers to its own container's width, not the viewport's.
 */
const items = (page: Page) =>
  page.locator('[data-fixture="description-list"] [data-slot="description-list-item"]').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    }),
  );

for (const theme of ["light", "dark"] as const) {
  test.describe(theme, () => {
    test("two columns in a wide container even in a narrow viewport", async ({ page }) => {
      await page.setViewportSize({ width: 500, height: 900 });
      await page.goto(`/?description-list&width=560&theme=${theme}`);
      const [first, second, third] = await items(page);
      expect(second!.top, "second item shares the first row").toBe(first!.top);
      expect(second!.left).toBeGreaterThan(first!.left);
      expect(third!.top, "third starts a new row").toBeGreaterThan(first!.bottom);
      expect(third!.left).toBe(first!.left);
    });

    test("one column in a narrow container even in a wide viewport", async ({ page }) => {
      await page.setViewportSize({ width: 1400, height: 900 });
      await page.goto(`/?description-list&width=320&theme=${theme}`);
      const rows = await items(page);
      for (const [index, row] of rows.entries()) {
        expect(row.left, `item ${index} starts at the same edge`).toBe(rows[0]!.left);
        if (index > 0) expect(row.top, `item ${index} sits below the previous one`).toBeGreaterThanOrEqual(rows[index - 1]!.bottom);
      }
    });

    test("a long unbroken value wraps inside its column", async ({ page }) => {
      for (const width of [320, 560, 720]) {
        await page.goto(`/?description-list&width=${width}&theme=${theme}`);
        const box = page.locator('[data-fixture="description-list"]');
        const list = await box.boundingBox();
        for (const item of await items(page)) {
          expect(item.right, `item inside the ${width}px container`).toBeLessThanOrEqual(list!.x + list!.width);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no horizontal page scroll at ${width}px`).toBe(true);
        const url = page.getByText(/^https:\/\/revido\.example/);
        const urlBox = (await url.boundingBox())!;
        const line = await url.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
        expect(urlBox.height, `the value wraps onto several lines at ${width}px`).toBeGreaterThan(line * 1.5);
        expect(urlBox.x + urlBox.width).toBeLessThanOrEqual(list!.x + list!.width);
      }
    });

    test("terms are quieter than details, and an empty value is a dash", async ({ page }) => {
      await page.goto(`/?description-list&width=640&theme=${theme}`);
      const colours = await page.evaluate(() => {
        const dt = document.querySelector('[data-slot="description-list-item"] dt')!;
        const dd = document.querySelector('[data-slot="description-list-item"] dd')!;
        return { term: getComputedStyle(dt).color, details: getComputedStyle(dd).color, termSize: parseFloat(getComputedStyle(dt).fontSize), detailsSize: parseFloat(getComputedStyle(dd).fontSize) };
      });
      expect(colours.term).not.toBe(colours.details);
      expect(colours.termSize).toBeLessThan(colours.detailsSize);
      const empty = page.locator('[data-slot="description-list-item"][data-empty] dd');
      await expect(empty.locator("span[aria-hidden]")).toHaveText("—");
      const accessible = await empty.evaluate((el) => el.textContent);
      expect(accessible).toContain("None");
    });
  });
}
