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

test.describe('the colors page', () => {
  test('one color changes its shades, the examples, the code and the address', async ({page}) => {
    await open(page);
    await expect(shades(page,'Brand').getByRole('button')).toHaveCount(12);
    await expect(shades(page,'Grays').getByRole('button')).toHaveCount(20);
    const field = page.getByRole('textbox',{name:/Brand color/});
    await field.fill('#0F766E');
    await field.press('Enter');
    await expect(shades(page,'Brand').getByRole('button',{name:'brand-500, #0F766E, your color'})).toBeVisible();
    await expect(page.locator('pre',{hasText:'writeFileSync'})).toContainText('brand: "#0F766E"');
    await expect(page).toHaveURL(/\?colors\.brand=(%23)?0F766E$/i);
    await expect(page.getByRole('region',{name:'Light mode',exact:true}).getByRole('button',{name:'Finish repair'})).toHaveCSS('background-color',BRAND);
    await expect(page.getByRole('region',{name:'Your brand in light mode'}).getByRole('button',{name:'Save'})).toHaveCSS('background-color',BRAND);
    // The theme editor opens with the same colors.
    await expect(page.getByRole('link',{name:'Open in the theme editor'})).toHaveAttribute('href',/^\/playground\?colors\.brand=(%23)?0F766E$/i);
  });

  test('a shade says where it is used and copies its class, by mouse and by keyboard', async ({page,context}) => {
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await open(page,'?colors.brand=%230F766E');
    const brand = shades(page,'Brand');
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

  test('nothing sticks out of the page at any width', async ({page}) => {
    await open(page);
    for (const width of [320,390,620,768,800,1024,1100,1280,1440]) {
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
      const start = page.locator('header.nav').getByRole('link',{name:'Start building'});
      await expect.poll(async () => { const box = (await start.boundingBox())!; return box.x + box.width; },{message:`${path} at ${width}`}).toBeLessThanOrEqual(width);
    }
  }
});

test('the theme editor starts with the colors and their shades', async ({page}) => {
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('/playground');
  await expect(page.locator('[data-playground][data-ready=true]')).toBeVisible({timeout:60_000});
  const panel = page.getByRole('complementary',{name:'Theme values'});
  for (const name of ['Brand','Grays','Success','Warning','Error','Info'])
    await expect(panel.getByRole('toolbar',{name:`${name} shades`})).toBeVisible();
  await panel.locator('[data-shade=error-300]').click();
  await expect(page.getByRole('dialog',{name:'error-300'}).getByText('Error text and delete buttons')).toBeVisible();
  await page.keyboard.press('Escape');
  await panel.getByRole('radio',{name:'Teal'}).or(panel.getByRole('button',{name:'Teal'})).first().click();
  await expect(panel.locator('[data-shade=brand-500]')).toHaveAttribute('aria-label',/#0F766E/i);
  await expect(panel.getByRole('link',{name:'See them all'})).toHaveAttribute('href',/^\/colors\?colors\.brand=/);
});

test('home leads to the colors', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Choose a few colors. Get everything.'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Choose your colors'})).toHaveAttribute('href',/^\/colors/);
});
