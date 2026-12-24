import { expect, test } from "@playwright/test";

// One colour per series: the legend, the bars and the tooltip paint the same pixels, highlighted category or not.
for (const theme of ["light", "dark"] as const) for (const width of [390, 1280]) {
  test(`bars have the legend's colour (${theme}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/chart-colors.html?theme=${theme}`);
    await expect(page.getByTestId("chart")).toHaveCount(6);
    const charts = await page.getByTestId("chart").evaluateAll((cards) => cards.map((card) => {
      const paint = (element: Element) => { const { backgroundColor, opacity } = getComputedStyle(element); return `${backgroundColor} ${opacity}`; };
      const bars = Array.from(card.querySelectorAll<HTMLElement>('[data-slot$="-chart-bar"]'));
      const ids = [...new Set(bars.map((bar) => bar.dataset.series!))];
      const swatches = Array.from(card.querySelectorAll('span[aria-hidden][class*="bg-chart-"]')).filter((element) => !element.hasAttribute("data-slot")).map(paint);
      return { swatches, bars: ids.map((id) => [...new Set(bars.filter((bar) => bar.dataset.series === id).map(paint))]) };
    }));
    for (const chart of charts) expect(chart.bars).toEqual(chart.swatches.map((swatch) => [swatch]));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    const target = page.locator('[data-slot="combo-chart-target"]').first();
    await target.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const markers = page.getByRole("tooltip").locator('[class*="bg-chart-"]');
    await expect(markers).toHaveCount(3);
    const [first, second] = await markers.evaluateAll((items) => items.map((item) => getComputedStyle(item).backgroundColor));
    expect([[`${first} 1`], [`${second} 1`]]).toEqual(charts[0]!.bars);
  });
}
