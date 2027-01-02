import {expect, test} from '@playwright/test';
import {openLayers} from './open-layers';

test.use({contextOptions: {reducedMotion: 'reduce'}});

for (const width of [390, 1440, 2560]) {
  test(`every page starts and ends on the same edges as the header at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    const logos: number[] = [];
    for (const path of ['/', '/components', '/components/date-picker', '/examples', '/docs', '/colors']) {
      // The built site: a dev server that compiles every page for the first time runs out of time.
      await page.goto(`http://localhost:3188${path}`);
      const edge = await page.evaluate(() => {
        const logo = document.querySelector('.nav .brand-mark')!.getBoundingClientRect();
        const range = document.createRange();
        // On a wide catalog page the names in the side navigation stand first, otherwise the headline does.
        const rail = [...document.querySelectorAll('.catalog-sidebar [data-slot=sidebar-item] span')].find(item => item.getBoundingClientRect().width > 0);
        range.selectNodeContents(rail ?? document.querySelector('main h1')!);
        return {logo: logo.left, text: range.getBoundingClientRect().left};
      });
      logos.push(edge.logo);
      expect(Math.abs(edge.logo - edge.text), path).toBeLessThanOrEqual(2);
    }
    expect(Math.max(...logos) - Math.min(...logos)).toBeLessThanOrEqual(1);
  });
}

test('related components stand in tiles of one height', async ({page}) => {
  await page.goto('/components/date-picker');
  const tiles = page.locator('.related-tiles .gallery-stage');
  await expect(tiles.first()).toBeAttached();
  const heights = await tiles.evaluateAll(items => items.map(item => Math.round(item.getBoundingClientRect().height)));
  // One height for all of them: what the tallest one has in the gallery (Calendar, 360px), up to the limit of 340px.
  expect(heights.length).toBeGreaterThan(0);
  expect(new Set(heights)).toEqual(new Set([340]));
});

test('a map page shows a drawing and says what the real map needs', async ({page}) => {
  await page.goto('/components/map-view');
  const stage = page.locator('.doc-preview');
  await expect(stage.locator('.stage-picture svg').first()).toBeAttached();
  await expect(stage.getByText('This map is a drawing.', {exact: false})).toBeVisible();
  await expect(page.getByText('The map isn’t set up yet')).toHaveCount(0);
  await expect(page.getByText("The map isn't set up yet")).toHaveCount(0);
});

test('a dialog page shows the dialog open, and the real one still opens', async ({page}) => {
  await page.goto('/components/dialog');
  const stage = page.locator('.doc-preview');
  await expect(stage.locator('.stage-picture').getByText('Share Ridge loop')).toBeVisible();
  await expect(page.getByRole('dialog', {name: 'Share Ridge loop'})).toHaveCount(0);
  await expect(page.getByRole('dialog', {name: 'Rename project'})).toHaveCount(0);
  expect(await openLayers(page)).toBe(0);
  await expect(async () => {
    await stage.getByRole('button', {name: 'Open dialog'}).click();
    await expect(page.getByRole('dialog', {name: 'Rename project'})).toBeVisible({timeout: 1500});
  }).toPass();
});

test('the code on the stage can be pasted: it has children and imports', async ({page}) => {
  await page.goto('/components/accordion');
  const code = page.locator('.doc-preview .code-block');
  await expect(code).toContainText('<AccordionItem id="general">');
  await expect(code).toContainText("from '@revido/kit'");
  await page.goto('/components/tooltip');
  await expect(code).toContainText("import { Archive } from 'lucide-react';");
});

test('an open picture keeps its place while it loads and fits a phone', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  for (const slug of ['date-picker', 'sheet', 'map-split']) {
    await page.goto(`/components/${slug}`);
    const picture = page.locator('.stage-picture');
    const before = await picture.boundingBox();
    await expect(picture.locator(':scope > *')).not.toHaveCount(0);
    const after = await picture.boundingBox();
    expect(after!.height).toBe(before!.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), slug).toBeLessThanOrEqual(0);
  }
});
