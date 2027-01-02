import {expect, test, type Page} from '@playwright/test';

test.use({baseURL: 'http://localhost:3188'});

/** The heading levels people hear, without the written documents inside an editor: their headings belong to the text. */
const outline = (page: Page) => page.locator('main').evaluate(main => [...main.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')]
  .filter(element => !element.closest('[contenteditable],[inert],[aria-hidden=true]'))
  .map(element => Number(element.getAttribute('aria-level') ?? element.tagName[1])));

for (const slug of ['sidebar', 'editor', 'page', 'app-frame', 'dialog']) {
  test(`the live examples of ${slug} stay below the headings of the page`, async ({page}) => {
    const asked: string[] = [];
    page.on('request', request => asked.push(request.url()));
    // A sample video comes from another company's server: when that one is slow, the network here never gets quiet.
    await page.route(url => url.hostname !== 'localhost', route => route.abort());
    await page.goto(`/components/${slug}`);
    await page.waitForLoadState('networkidle');
    // Far examples draw when the reader comes near.
    for (let step = 0; step < 12; step += 1) {await page.mouse.wheel(0, 1200); await page.waitForTimeout(120);}
    await page.waitForLoadState('networkidle');
    const levels = await outline(page);
    expect(levels.filter(level => level === 1)).toHaveLength(1);
    const inStages = await page.locator('main [data-live-stage], main .preview-stage').evaluateAll(stages => stages.flatMap(stage => [...stage.querySelectorAll('h1,h2,h3,h4,h5,h6')])
      .filter(element => !element.closest('[contenteditable],[inert],[aria-hidden=true]'))
      .map(element => Number(element.getAttribute('aria-level') ?? element.tagName[1])));
    expect(Math.min(...inStages, 9)).toBeGreaterThan(2);
    expect(asked.filter(url => /(^|\.)loom\.com$/.test(new URL(url).hostname))).toEqual([]);
  });
}

test('"Pull the edge" names no device before it knows the width', async ({page}) => {
  const html = await (await page.request.get('/')).text();
  const group = /aria-label="Width of the screen".*?<\/div>/s.exec(html)![0];
  expect(group).toContain('aria-checked="false"');
  expect(group).not.toContain('aria-checked="true"');
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/');
  await expect(page.getByRole('radiogroup', {name: 'Width of the screen'}).getByRole('radio', {name: 'Desktop'})).toBeChecked();
});

for (const [from, to] of [['/#get-started', '/docs'], ['/#coding-agent-walkthrough', '/docs#coding-agents']] as const) {
  test(`the old address ${from} leads to ${to}`, async ({page}) => {
    await page.goto(from);
    await expect(page).toHaveURL(`http://localhost:3188${to}`);
  });
}
