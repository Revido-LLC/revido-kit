import {expect,test,type Page} from '@playwright/test';
import { expectCopied } from './clipboard';

const open = async (page: Page, search = '') => {
  await page.goto(`/colors${search}`);
  await expect(page.locator('main[data-ready=true]')).toBeVisible({timeout:60_000});
};
const shades = (page: Page, name: string) => page.getByRole('toolbar',{name:`${name} shades`});
/** #0F766E as the Kit writes it. */
const BRAND = 'oklch(0.5109 0.0861 186.39)';
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const field = (page: Page) => page.getByRole('textbox',{name:'Brand color',exact:true});

test.describe('the colors page', () => {
  test('one color changes its shades, the app, both modes, the code and the address', async ({page}) => {
    await page.setViewportSize({width:1440,height:900});
    await open(page);
    await expect(page.getByRole('heading',{level:1})).toHaveText(/Pick one color/);
    // The control, the app and the shades are there before anyone scrolls.
    await expect(field(page)).toBeInViewport();
    await expect(shades(page,'Brand')).toBeInViewport();
    await expect(shades(page,'Brand').getByRole('button')).toHaveCount(12);
    await expect(shades(page,'Grays').getByRole('button')).toHaveCount(20);
    for (const name of ['Success','Warning','Error','Info']) await expect(shades(page,name).getByRole('button')).toHaveCount(12);
    await field(page).fill('#0F766E');
    await field(page).press('Enter');
    await expect(shades(page,'Brand').getByRole('button',{name:'brand-500, #0F766E, your color'})).toBeVisible();
    await expect(page.locator('pre',{hasText:'writeFileSync'})).toContainText('brand: "#0F766E"');
    await expect(page).toHaveURL(/\?colors\.brand=(%23)?0F766E$/i);
    for (const [region, button] of [['Trailhead, a sample app in your colors','Publish'],['Light mode','Save changes']] as const)
      await expect(page.getByRole('region',{name:region,exact:true}).getByRole('button',{name:button})).toHaveCSS('background-color',BRAND);
    // The page wears it too.
    await expect(page.getByRole('button',{name:'Copy for your agent'})).toHaveCSS('background-color',BRAND);
    // The theme editor opens with the same colors.
    await expect(page.getByRole('link',{name:'Open in the theme editor'})).toHaveAttribute('href',/^\/playground\?colors\.brand=(%23)?0F766E$/i);
  });

  test('half a color is not a change, and a quick pick and the hue are', async ({page}) => {
    await open(page);
    await field(page).fill('#0F7');
    await expect(field(page)).toHaveValue('#0F7');
    await expect(shades(page,'Brand').locator('[data-shade=brand-500]')).toHaveAttribute('aria-label',/#4460E6/);
    await page.getByRole('radiogroup',{name:'Brand color quick picks'}).getByRole('radio',{name:'Teal'}).click();
    await expect(field(page)).toHaveValue('#0F766E');
    const hue = page.getByRole('slider',{name:'Hue'});
    await hue.press('ArrowRight');
    await expect(field(page)).not.toHaveValue('#0F766E');
    // All the way around and back is the same color again, not a weaker one.
    await hue.press('Home');
    await hue.press('End');
    const around = await field(page).inputValue();
    await hue.press('Home');
    await expect(field(page)).toHaveValue(around);
  });

  test('a shade says where it is used and copies its class, by mouse and by keyboard', async ({page,context}) => {
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await page.setViewportSize({width:1440,height:900});
    await open(page,'?colors.brand=%230F766E');
    const brand = shades(page,'Brand');
    await expect(brand.locator('[data-shade=brand-500]')).toContainText('Buttons');
    await expect(brand.locator('[data-shade=brand-600]')).toContainText('Links');
    await brand.locator('[data-shade=brand-500]').click();
    const details = page.getByRole('dialog',{name:'brand-500'});
    await expect(details.getByText('Your color, exactly as you chose it')).toBeVisible();
    await expect(details.getByText('Primary buttons, switches and selection')).toBeVisible();
    await expectCopied(page, async () => {
      // The page can still be scrolling to the shade, and scrolling closes its details.
      if (!await details.isVisible()) await brand.locator('[data-shade=brand-500]').click();
      await details.getByRole('button',{name:'Copy bg-brand-500'}).click({timeout:3000});
    }, text => expect(text).toBe('bg-brand-500'));
    // Another shade takes over in one press.
    await brand.locator('[data-shade=brand-600]').click();
    await expect(page.getByRole('dialog',{name:'brand-600'})).toBeVisible();
    await expect(details).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    const grays = shades(page,'Grays');
    await grays.locator('[data-shade=gray-100]').focus();
    await page.keyboard.press('ArrowDown');
    await expect(grays.locator('[data-shade=gray-850]')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(grays.locator('[data-shade=gray-0]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog',{name:'gray-0'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(grays.locator('[data-shade=gray-0]')).toBeFocused();
    // One Tab leaves the scale.
    await page.keyboard.press('Tab');
    await expect(grays.locator(':focus')).toHaveCount(0);
  });

  test('a color that is hard to read says so and offers the nearest one that is not', async ({page}) => {
    await open(page,'?colors.brand=%23FFC107');
    await expect(page.getByText('Buttons are hard to see on the light page')).toBeVisible({timeout:20_000});
    await page.getByRole('button',{name:/^Use #/}).click();
    await expect(page.getByText('Text and controls are readable in light and dark.')).toBeVisible({timeout:20_000});
  });

  test('the grays take a little of the brand, and every role shows its contrast', async ({page}) => {
    await open(page,'?colors.brand=%23BE2363');
    const like = page.getByRole('button',{name:'Like your color'});
    await expect(like).toHaveAttribute('aria-pressed','false');
    await like.click();
    await expect(like).toHaveAttribute('aria-pressed','true');
    await expect(page).toHaveURL(/colors\.gray=/);
    // The header is on the same surface as the page under it.
    const ground = (selector: string) => page.locator(selector).evaluate(element => getComputedStyle(element).getPropertyValue('--background'));
    expect(await ground('header.nav')).toBe(await ground('main'));
    const text = page.getByRole('table',{name:/contrast/}).getByRole('row',{name:/text-foreground-tertiary/});
    await expect(text).toContainText('gray-600');
    await expect(text.getByRole('img',{name:'enough contrast'})).toHaveCount(2);
    // The focus ring is measured like every text, and the sentence above the table names the least each needs.
    const ring = page.getByRole('table',{name:/contrast/}).getByRole('row',{name:/ring-ring/});
    await expect(ring.getByRole('img',{name:'enough contrast'})).toHaveCount(2);
    for (const cell of await ring.getByRole('cell').filter({has:page.getByRole('img')}).all()) expect(Number(/(\d+\.\d)\D*$/.exec((await cell.textContent())!)![1])).toBeGreaterThanOrEqual(3);
    await expect(page.getByRole('region',{name:'You say what a color is for'})).toContainText('Text needs a contrast of 4.5, a focus ring 3.');
    // Another page gets the site's own colors back.
    await page.locator('header.nav').getByRole('link',{name:'Revido Kit home'}).click();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.locator('.site').evaluate(element => (element as HTMLElement).style.length)).toBe(0);
  });

  test('the numbers in the text are the numbers on the page', async ({page}) => {
    await open(page);
    const jobs = page.getByRole('region',{name:'One color does six jobs'});
    await expect(jobs.getByRole('heading',{level:3})).toHaveCount(6);
    const more = page.getByRole('region',{name:'Colors for groups and people'});
    await expect(more.getByRole('heading',{name:'Eight categories'})).toBeVisible();
    await expect(more.getByRole('heading',{name:'Eight colors for people'})).toBeVisible();
    await expect(more.getByRole('list',{name:'Tasks by project'}).or(more.getByRole('grid',{name:'Tasks by project'})).locator('[data-slot=badge]')).toHaveCount(8);
  });

  test('the color stays at hand further down the page', async ({page}) => {
    await page.setViewportSize({width:1440,height:900});
    await open(page);
    const dock = page.getByRole('group',{name:'Your brand color, always at hand'});
    await expect(dock).toHaveCount(0);
    await page.locator('#light-and-dark').scrollIntoViewIfNeeded();
    await dock.getByRole('radio',{name:'Teal'}).click();
    await expect(page.getByRole('region',{name:'Dark mode',exact:true}).getByRole('button',{name:'Save changes'})).not.toHaveCSS('background-color','oklch(0.548 0.205 269.41)');
    await expect(page).toHaveURL(/0F766E/);
  });

  test('nothing sticks out of the page at any width', async ({page}) => {
    await open(page);
    for (const width of [320,390,620,768,800,1024,1100,1280,1440,1920]) {
      await page.setViewportSize({width,height:900});
      await expect.poll(() => sideways(page),{message:`at ${width}`}).toBe(0);
    }
  });
});

test('the header keeps every control in view at any width', async ({page}) => {
  for (const path of ['/colors','/components']) {
    await page.goto(path);
    for (const width of [320,767,768,1024,1119,1120,1279,1280]) {
      await page.setViewportSize({width,height:900});
      // On a phone the menu is the last control, and GitHub is inside it.
      const last = page.locator('header.nav .nav-end').locator('a:visible,button:visible').last();
      await expect.poll(async () => { const box = (await last.boundingBox())!; return box.x + box.width; },{message:`${path} at ${width}`}).toBeLessThanOrEqual(width);
    }
  }
});

test('the theme editor starts with the colors and their shades', async ({page}) => {
  // The built site, so a dev server that compiles a page for the first time cannot stall it.
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('http://localhost:3188/playground');
  await expect(page.locator('[data-playground][data-ready=true]')).toBeVisible({timeout:60_000});
  const panel = page.getByRole('complementary',{name:'Theme values'});
  for (const name of ['Brand','Grays','Success','Warning','Error','Info'])
    await expect(panel.getByRole('toolbar',{name:`${name} shades`})).toBeVisible();
  await panel.locator('[data-shade=error-300]').click();
  await expect(page.getByRole('dialog',{name:'error-300'}).getByText('Error text and delete buttons')).toBeVisible();
  await page.keyboard.press('Escape');
  await panel.getByRole('radio',{name:'Teal'}).click();
  await expect(panel.locator('[data-shade=brand-500]')).toHaveAttribute('aria-label',/#0F766E/i);
  await expect(panel.getByRole('link',{name:'See them all'})).toHaveAttribute('href',/^\/colors\?colors\.brand=/);
});

test('the header leads to the colors from any page', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Colors'}).click();
  await expect(page).toHaveURL(/\/colors$/);
  await expect(page.getByRole('heading',{level:1,name:/Pick one color/})).toBeVisible();
});
