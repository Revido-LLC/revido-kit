import {expect, test, type Page} from '@playwright/test';

/** The wall of live components under the hero of the home page. */
const wall = (page: Page) => page.getByRole('region', {name: 'Choose a few colors. Get everything.'});
const scope = (page: Page) => wall(page).locator('[data-slot=kit-theme-scope]');
/** A theme value of the wall. An element that React replaces at that moment has no values at all, so an empty one is asked for again. */
async function value(page: Page, name: string) {
  let found = '';
  await expect.poll(async () => found = await scope(page).evaluate((element, key) => getComputedStyle(element).getPropertyValue(key).trim(), name)).not.toBe('');
  return found;
}
const bar = (page: Page) => page.getByRole('group', {name: 'Theme of the components below'});

async function open(page: Page) {
  await page.goto('/');
  await bar(page).scrollIntoViewIfNeeded();
  await expect(scope(page).getByRole('button', {name: /^Book 14 Oct/})).toBeVisible({timeout: 30_000});
}

test('each control changes the whole wall', async ({page}) => {
  await open(page);
  const button = scope(page).getByRole('button', {name: /^Book 14 Oct/});
  const before = await button.evaluate(element => getComputedStyle(element).backgroundColor);
  await bar(page).getByRole('radio', {name: 'Forest'}).click();
  await expect.poll(() => button.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(before);
  await bar(page).getByRole('radio', {name: 'Square corners'}).click();
  await expect(button).toHaveCSS('border-radius', '0px');
  await bar(page).getByRole('button', {name: /Font/}).click();
  await page.getByRole('option', {name: 'Geist', exact: true}).click();
  await expect(button).toHaveCSS('font-family', /Geist Variable/);
  const height = (await button.boundingBox())!.height;
  await bar(page).getByRole('button', {name: /Density/}).click();
  await page.getByRole('option', {name: 'Roomy'}).click();
  await expect.poll(async () => (await button.boundingBox())?.height ?? height).toBeGreaterThan(height);
  const canvas = await value(page, '--background-canvas');
  await bar(page).getByRole('button', {name: /Gray tone/}).click();
  await page.getByRole('option', {name: 'Cool'}).click();
  await expect.poll(() => value(page, '--background-canvas')).not.toBe(canvas);
  await bar(page).getByRole('radio', {name: 'Dark'}).click();
  await expect(scope(page)).toHaveClass(/dark/);
});

test('takes any color, and another theme', async ({page}) => {
  await open(page);
  const primary = await value(page, '--primary');
  await bar(page).getByRole('button', {name: 'Your own brand color'}).click();
  const hex = page.getByRole('dialog').getByRole('textbox', {name: 'Hex'});
  await hex.fill('#0A7E8C');
  await hex.press('Enter');
  await expect.poll(() => value(page, '--primary')).not.toBe(primary);
  await page.keyboard.press('Escape');
  await bar(page).getByRole('button', {name: 'Try another theme'}).click();
  await expect.poll(() => value(page, '--primary')).toBe(primary);
});

test('gives the code of the theme on screen', async ({page}) => {
  await open(page);
  await bar(page).getByRole('radio', {name: 'Forest'}).click();
  await bar(page).getByRole('button', {name: 'Get the code'}).click();
  const dialog = page.getByRole('dialog', {name: 'Use this theme'});
  await expect(dialog).toContainText('/playground?');
  await dialog.getByRole('radio', {name: 'Code', exact: true}).click();
  await expect(dialog).toContainText('createTheme({');
  await expect(dialog).toContainText('#12715B');
});

test('the parts work', async ({page}) => {
  await open(page);
  const live = scope(page);
  await live.getByRole('button', {name: /^Book 14 Oct/}).click();
  await expect(live.getByText(/^Booked for 14 Oct 2026/)).toBeVisible();

  const chat = live.getByRole('group', {name: 'Conversation with a customer'});
  await chat.getByRole('button', {name: 'Send', exact: true}).click();
  await expect(chat.getByText('Perfect, thank you so much.')).toBeVisible();

  const invoice = live.getByRole('group', {name: 'Invoice', exact: true});
  await expect(invoice).toContainText('4,537.50');
  await invoice.getByRole('button', {name: /increase/i}).click();
  await expect(invoice).toContainText('6,050.00');

  const commands = live.getByRole('group', {name: 'Commands', exact: true});
  await commands.scrollIntoViewIfNeeded();
  await commands.getByRole('combobox').fill('huts');
  await page.keyboard.press('Enter');
  await expect(commands.getByRole('status')).toHaveText('You chose “Huts and campsites”.');

  const tasks = live.getByRole('group', {name: 'Tasks', exact: true});
  await tasks.getByRole('button', {name: 'Move Rate a campsite'}).click();
  await page.getByRole('menuitem', {name: 'Move to done'}).click();
  await expect(tasks.getByText('1 task is done')).toBeVisible();
});

for (const width of [390, 820, 1440, 1920]) {
  test(`fills its columns at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await open(page);
    // Every heavy tile loads on the way down.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate(top => scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    await expect(scope(page).locator('[data-slot=skeleton]:visible')).toHaveCount(0);
    expect(await wall(page).evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    const gaps = await scope(page).evaluate(element => {
      const box = element.getBoundingClientRect();
      const tiles = [...element.querySelectorAll('[data-tile]')].map(tile => tile.getBoundingClientRect()).filter(rect => rect.width > 0);
      const bottom = Math.max(...tiles.map(rect => rect.bottom));
      const end = Math.max(...tiles.map(rect => rect.right));
      // Below and beside every tile there is another one, or the edge of the wall.
      return tiles.filter(rect => {
        const below = rect.bottom > bottom - 2 || tiles.some(other => Math.abs(other.top - rect.bottom) < 2 && other.left < rect.right && other.right > rect.left);
        const beside = rect.right > end - 2 || tiles.some(other => other.left > rect.right && other.left - rect.right < 20 && other.top < rect.bottom && other.bottom > rect.top);
        return !below || !beside;
      }).map(rect => [rect.left - box.left, rect.top - box.top, rect.width, rect.height].map(Math.round).join());
    });
    expect(gaps).toEqual([]);
  });
}

for (const width of [1440, 390]) test(`the Tab key can go past the examples at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 900});
  await open(page);
  const skip = wall(page).getByRole('link', {name: 'Skip the examples'});
  const isSeen = () => skip.evaluate(link => {
    const {left, top, width: wide, height} = link.getBoundingClientRect();
    return link.contains(document.elementFromPoint(left + wide / 2, top + height / 2));
  });
  expect(await isSeen()).toBe(false);
  // On a busy machine the focus can get lost while the page starts to run: then the walk begins again.
  await expect(async () => {
    await bar(page).getByRole('button', {name: 'Get the code'}).focus();
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused({timeout: 500});
  }).toPass();
  await expect.poll(isSeen).toBe(true);
  await page.keyboard.press('Enter');
  const next = page.locator('#pull-title');
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport();
  // The next stop is after the wall, in the section that the link names.
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => {
    const active = document.activeElement!;
    return !document.getElementById('home-wall-title')!.closest('section')!.contains(active) && !!(document.getElementById('pull-title')!.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING);
  })).toBe(true);
});
