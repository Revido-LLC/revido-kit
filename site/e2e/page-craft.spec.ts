import {expect, test, type Page} from '@playwright/test';
import {pressArea} from './press-area';

/** Small things that made pages look unfinished. Each test is one of them. */
const phone = {width: 390, height: 844};

test('the header shows nothing of a poster that passes under it', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/');
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({colorScheme: mode});
    const look = await page.locator('header.nav').evaluate(header => {
      const own = getComputedStyle(header);
      return {
        opaque: own.backgroundColor === getComputedStyle(document.querySelector('.site')!).backgroundColor,
        veils: ['::before', '::after'].map(part => getComputedStyle(header, part).content).filter(content => content !== 'none'),
        blur: own.backdropFilter,
      };
    });
    expect(look, mode).toEqual({opaque: true, veils: [], blur: 'none'});
  }
});

for (const path of ['/', '/colors', '/examples/inbox']) {
  test(`${path} ends one section gap above the footer`, async ({page}) => {
    await page.setViewportSize({width: 1440, height: 900});
    await page.goto(path);
    await page.locator('.site-footer').scrollIntoViewIfNeeded();
    const space = () => page.evaluate(() => {
      const inner = document.querySelector('.site-footer-inner')!.getBoundingClientRect().top;
      const last = [...document.querySelector('main')!.children].filter(part => getComputedStyle(part).position !== 'fixed').at(-1)!.getBoundingClientRect().bottom;
      return Math.round(inner - last);
    });
    await expect.poll(space).toBeLessThanOrEqual(180);
  });
}

for (const width of [320, 390]) {
  test(`all four sample apps are in view at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 844});
    await page.goto('/');
    const apps = page.getByRole('radiogroup', {name: 'Sample app'});
    for (const name of ['Projects', 'Clinic', 'Finance', 'Support']) {
      const app = apps.getByRole('radio', {name});
      await expect(async () => {
        await app.click();
        await expect(app).toBeChecked({timeout: 1000});
      }).toPass({timeout: 15000});
      // Each app brings its own font and spacing to the switch.
      await expect(page.getByRole('group', {name: `${name}, a sample app you can use`})).toBeVisible();
      expect(await apps.evaluate(track => track.scrollWidth - track.clientWidth), name).toBeLessThanOrEqual(1);
    }
  });
}

for (const width of [320, 345, 390]) {
  test(`the sample apps have 44px to press on a phone of ${width}px`, async ({browser}) => {
    const context = await browser.newContext({viewport: {width, height: 844}, hasTouch: true, isMobile: true});
    const page = await context.newPage();
    await page.goto('/');
    const apps = page.getByRole('radiogroup', {name: 'Sample app'});
    // The page of the server draws the switch before it knows its own width: then it cuts off what sticks out.
    await expect(apps).not.toHaveAttribute('data-overflow');
    for (const name of ['Projects', 'Clinic', 'Finance', 'Support']) {
      const size = await pressArea(apps.getByRole('radio', {name}));
      expect(size.width, name).toBeGreaterThanOrEqual(44);
      expect(size.height, name).toBeGreaterThanOrEqual(44);
    }
    expect(await apps.evaluate(track => track.scrollWidth - track.clientWidth)).toBeLessThanOrEqual(1);
    await context.close();
  });
}

test('the page heading comes before every other heading on component pages', async ({page}) => {
  for (const path of ['/components', '/components/button', '/components/dialog-title']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.querySelector('h1,h2,h3,h4')!.tagName), path).toBe('H1');
    await expect(page.getByRole('complementary', {name: 'Components'}).getByRole('group', {name: 'Take actions'})).toBeVisible();
  }
});

const lines = (page: Page, selector: string) => page.locator(selector).evaluateAll(all => all.map(node => {
  const range = document.createRange();
  range.selectNodeContents(node);
  return new Set([...range.getClientRects()].map(rect => Math.round(rect.bottom))).size;
}));

test('names stay in one piece on a phone', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    for (const slug of ['hold-to-confirm-button', 'chat-message-actions', 'conversation-outline-button', 'button-group']) {
      await page.goto(`/components/${slug}`);
      expect(await lines(page, '.component-header h1'), `${slug} heading at ${width}`).toEqual([1]);
      expect(new Set(await lines(page, '.component-pager strong')), `${slug} neighbors at ${width}`).toEqual(new Set([1]));
      const trail = page.getByRole('navigation', {name: 'Breadcrumb'});
      await expect.poll(() => trail.locator('a,[aria-current]').evaluateAll(all => all.filter(node => (node as HTMLElement).offsetWidth > 0 && node.scrollWidth > node.clientWidth + 1).map(node => node.textContent)), {message: `${slug} trail at ${width}`}).toEqual([]);
      const bar = page.locator('.doc-preview .example-code-tools');
      expect(await bar.evaluate(node => [...node.children].filter(part => part.getBoundingClientRect().height > 48).length), `${slug} code bar at ${width}`).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${slug} at ${width}`).toBe(true);
    }
  }
});

test('what is for coding agents is folded, and still in the page', async ({browser}) => {
  const page = await browser.newPage({viewport: phone, javaScriptEnabled: false});
  const html = await (await page.goto('http://localhost:3188/components/button'))!.text();
  expect(html).toContain('Details for coding agents');
  expect(html).toContain('disabledReason');
  const fold = page.getByRole('button', {name: 'Details for coding agents'});
  await expect(fold).toHaveAttribute('aria-expanded', 'false');
  expect((await page.locator('section:has(#good-to-know),#good-to-know').last().boundingBox())!.height).toBeLessThan(900);
  await page.close();
});

test('an example page names its parts in whole sentences', async ({page}) => {
  await page.goto('/examples/inbox');
  const parts = page.locator('main a[href^="/components/"] p, main a[href^="/components/"] small, main a[href^="/components/"] span');
  for (const text of await parts.allTextContents()) expect(text).not.toMatch(/…|\.\.\.$/);
  await expect(page.getByRole('heading', {name: 'Try this'}).locator('xpath=following::ol[1]/li')).toHaveCount(3);
});

test('the names of two sides stand above the app, not on it', async ({page}) => {
  for (const [width, height] of [[1440, 900], [820, 1100]] as const) {
    await page.setViewportSize({width, height});
    await page.goto('/playground');
    const split = page.getByRole('radio', {name: 'Split'}).or(page.getByRole('menuitem', {name: 'Split'}));
    if (!await split.first().isVisible()) await page.getByRole('button', {name: /More/}).first().click();
    await split.first().click();
    const device = page.locator('[data-device]');
    for (const name of ['Dark', 'Light']) {
      const label = page.locator('[class*=names]').getByText(name, {exact: true});
      await expect(label).toBeVisible();
      await expect.poll(async () => (await device.boundingBox())!.y - (await label.boundingBox())!.y - (await label.boundingBox())!.height).toBeGreaterThanOrEqual(0);
    }
  }
});

test('the brand color further down /colors is part of the header, and links land under it', async ({page}) => {
  await page.goto('/colors');
  await expect(page.locator('main[data-ready=true]')).toBeVisible();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({width, height: 844});
    await page.locator('#status').evaluate(heading => heading.scrollIntoView());
    const strip = page.getByRole('group', {name: 'Your brand color, always at hand'});
    await expect(strip).toBeVisible();
    const box = (await strip.boundingBox())!;
    const header = (await page.locator('header.nav').boundingBox())!;
    expect(Math.round(box.y)).toBe(Math.round(header.y + header.height));
    expect(box.width).toBeGreaterThanOrEqual(width - 20);
    for (const color of await strip.getByRole('radio').all()) {
      const dot = (await color.boundingBox())!;
      expect(dot.y, `${width}px`).toBeGreaterThanOrEqual(box.y);
      expect(dot.y + dot.height, `${width}px`).toBeLessThanOrEqual(box.y + box.height);
    }
    await expect.poll(async () => (await page.locator('#status').boundingBox())!.y).toBeGreaterThanOrEqual(box.y + box.height);
  }
});

for (const width of [320, 390, 820, 1440]) {
  test(`related tiles show a small window whole at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.goto('/components/dialog');
    for (const [slug, last] of [['alert-dialog', 'Delete route'], ['sheet', 'Save'], ['popover', 'Save']] as const) {
      const tile = page.locator('.related-tiles>li').filter({has: page.locator(`a[href="/components/${slug}"]`)});
      await tile.scrollIntoViewIfNeeded();
      await expect(tile.locator('[data-thumbnail=ready]')).toBeVisible();
      const [stage, button] = [await tile.locator('.gallery-stage').boundingBox(), await tile.getByText(last, {exact: true}).boundingBox()];
      expect(button!.y + button!.height, slug).toBeLessThanOrEqual(stage!.y + stage!.height);
    }
  });
}

test('the stages of Toaster and Editor show what they are for', async ({page}) => {
  await page.goto('/components/toaster');
  await expect(page.locator('.stage-picture').getByText('Invoice sent')).toBeVisible();
  await page.goto('/components/editor');
  const editor = page.locator('.stage-view').getByRole('textbox', {name: 'Plan for the winter routes'});
  await expect(editor.getByRole('heading', {name: 'Winter routes'})).toBeVisible();
  const readOnly = page.getByRole('switch', {name: 'readOnly'});
  // The switch itself is hidden for the eye; people press the label around it.
  await page.locator('label[data-slot=switch]').filter({has: readOnly}).click();
  await expect(readOnly).toBeChecked();
  await expect(page.locator('.doc-preview pre').first()).toContainText('readOnly');
});

test('an English note under a stage keeps its own direction in a page that reads right to left', async ({page}) => {
  await page.setViewportSize(phone);
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {document.documentElement.dir = 'rtl';}));
  await page.goto('/components/date-picker');
  const note = page.locator('.doc-preview .stage-note').first();
  await expect(note).toBeVisible();
  // The mark at the end of the sentence stands to the right of the letter before it.
  expect(await note.evaluate(element => {
    const text = [...element.childNodes].findLast(node => node.nodeType === Node.TEXT_NODE)! as Text;
    const box = (at: number) => {const range = new Range(); range.setStart(text, at); range.setEnd(text, at + 1); return range.getBoundingClientRect();};
    const end = text.data.trimEnd().length - 1;
    return {mark: /[.:]/.test(text.data[end]!), isAfter: box(end).left >= box(end - 1).right - 1};
  })).toEqual({mark: true, isAfter: true});
});

test('the cards of the first sample app show their points and their person on the smallest phone', async ({page}) => {
  await page.setViewportSize({width: 320, height: 844});
  await page.goto('/');
  const lane = page.getByRole('group', {name: /^Projects/}).locator('[data-slot=kanban-column]').first();
  await expect(lane).toBeVisible();
  const right = await lane.evaluate(element => {
    let edge = innerWidth;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) if (getComputedStyle(parent).overflowX !== 'visible') edge = Math.min(edge, parent.getBoundingClientRect().right);
    return {lane: element.getBoundingClientRect().right, edge};
  });
  expect(right.lane).toBeLessThanOrEqual(right.edge);
});

test('the swatches of /colors stay together and whole on the smallest phone', async ({page}) => {
  await page.setViewportSize({width: 320, height: 844});
  await page.goto('/colors');
  await expect(page.locator('main[data-ready=true]')).toBeVisible();
  const rows = (dots: {top: number}[]) => new Set(dots.map(dot => Math.round(dot.top))).size;
  const boxes = (group: ReturnType<Page['locator']>) => group.getByRole('radio').evaluateAll(all => all.map(dot => (dot.closest('label') ?? dot).getBoundingClientRect().toJSON() as {top: number; right: number}));
  const first = await boxes(page.locator('main').getByRole('radiogroup').first());
  expect(first.length).toBeGreaterThan(4);
  expect(rows(first)).toBe(1);
  await page.locator('#status').evaluate(heading => heading.scrollIntoView());
  const strip = page.getByRole('group', {name: 'Your brand color, always at hand'});
  await expect(strip).toBeVisible();
  const docked = await boxes(strip);
  expect(rows(docked)).toBe(1);
  expect(Math.max(...docked.map(dot => dot.right))).toBeLessThanOrEqual(320);
});
