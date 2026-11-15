import { expect, test } from '@playwright/test';

test('a long record title truncates before its meeting metric at 375 and 800 px', async ({ page }) => {
  await page.goto('/components/record-row');
  const row = page.getByRole('region', { name: 'Long meeting title and metric' }).locator('[data-slot="record-row"]');
  const metric = row.locator('[data-slot="record-row-metric"]');
  await expect(metric).toHaveText('Nov 13, 2026 · 60 min');

  for (const width of [375, 800]) {
    await row.evaluate((element, nextWidth) => { (element as HTMLElement).style.width = `${nextWidth}px`; }, width);
    const sizes = await row.evaluate((element) => {
      const title = element.querySelector('[data-slot="record-row-title"]')!;
      const metric = element.querySelector('[data-slot="record-row-metric"]')!;
      return {
        rowWidth: element.getBoundingClientRect().width,
        rowClientWidth: element.clientWidth,
        rowScrollWidth: element.scrollWidth,
        titleClientWidth: title.clientWidth,
        titleScrollWidth: title.scrollWidth,
        metricClientWidth: metric.clientWidth,
        metricScrollWidth: metric.scrollWidth,
      };
    });
    expect(sizes.rowWidth).toBeCloseTo(width, 0);
    expect(sizes.titleClientWidth).toBeGreaterThan(48);
    expect(sizes.titleScrollWidth).toBeGreaterThan(sizes.titleClientWidth);
    expect(sizes.metricScrollWidth).toBeLessThanOrEqual(sizes.metricClientWidth);
    expect(sizes.rowScrollWidth).toBeLessThanOrEqual(sizes.rowClientWidth);
  }

  await row.evaluate((element) => { (element as HTMLElement).style.width = '220px'; });
  const narrow = await row.evaluate((element) => {
    const title = element.querySelector('[data-slot="record-row-title"]')!;
    const metric = element.querySelector('[data-slot="record-row-metric"]')!;
    return { titleWidth: title.clientWidth, metricWidth: metric.clientWidth, metricScrollWidth: metric.scrollWidth };
  });
  expect(narrow.titleWidth).toBeCloseTo(48, 0);
  expect(narrow.metricScrollWidth).toBeGreaterThan(narrow.metricWidth);
});
