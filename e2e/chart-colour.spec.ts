import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"]) for (const width of [390, 1280]) for (const component of ["combo-chart", "grouped-bar-chart"]) {
  test(`${component} paints every bar in its legend's colour, ${theme} ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/examples.html?component=${component}&theme=${theme}`);
    await expect(page.locator(`[data-slot="${component}-bar"]`).first()).toBeVisible();
    const charts = await page.locator(`[data-slot="${component}"]`).evaluateAll((roots, slot) => roots.map((root) => {
      const fill = (element: Element) => {
        const style = getComputedStyle(element);
        return `${style.backgroundColor} at ${style.opacity}`;
      };
      const legend = Array.from(root.querySelectorAll('[class*="size-(--size-step-2)"][class*="bg-chart-"]'), fill);
      const bars = new Map<string, Set<string>>();
      for (const bar of root.querySelectorAll<HTMLElement>(`[data-slot="${slot}-bar"]`)) {
        bars.set(bar.dataset.series!, (bars.get(bar.dataset.series!) ?? new Set()).add(fill(bar)));
      }
      return { legend, bars: Array.from(bars.values(), (fills) => Array.from(fills)) };
    }), component);
    for (const { legend, bars } of charts.filter((chart) => chart.bars.length)) expect(bars).toEqual(legend.map((fill) => [fill]));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.KIT_SHOTS) await page.screenshot({ path: `${process.env.KIT_SHOTS}/${info.title.replace(/\W+/g, "-")}.png`, fullPage: true });
  });
}
