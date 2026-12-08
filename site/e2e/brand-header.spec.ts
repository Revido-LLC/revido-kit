import {expect,test,type Locator} from '@playwright/test';

const accent = (locator: Locator) => locator.evaluate(element => getComputedStyle(element).getPropertyValue('--primary-text'));

// The Revido mark and wordmark must never push the header past the viewport on a phone.
for (const width of [320,360,375,390,414]) {
  test(`header with the Revido mark fits a ${width}px phone`,async({page})=>{
    await page.setViewportSize({width,height:800});
    await page.goto('/');
    const brand=page.getByRole('banner').getByRole('link',{name:'Revido Kit home'});
    await expect(brand).toBeVisible();
    await expect(brand.locator('svg')).toHaveCount(1);
    await expect(page.getByRole('button',{name:'Customize site theme'})).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}

test('footer carries the mark and links to Revido',async({page})=>{
  await page.goto('/');
  const footer=page.getByRole('contentinfo');
  await expect(footer.getByRole('link',{name:'Revido Kit'}).locator('svg')).toHaveCount(1);
  await expect(footer.getByRole('link',{name:'Meet Revido'})).toHaveAttribute('href','https://revido.co');
});

test('the wordmark has no underline and retains its keyboard focus ring', async ({page}) => {
  await page.goto('/');
  const home = page.getByRole('banner').getByRole('link',{name:'Revido Kit home'});
  await home.hover();
  await expect(home).toHaveCSS('background-image','none');
  await page.keyboard.press('Tab'); // skip link
  await page.keyboard.press('Tab');
  await expect(home).toBeFocused();
  await expect(home).not.toHaveCSS('box-shadow','none');
});

test('site presets persist across routes, reach Spotlight, and reset on a phone', async ({page}) => {
  await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
  // Exercise a built site so a dev-server compile cannot stall client navigation.
  await page.goto('http://localhost:3188/');
  const header = page.getByRole('banner',{name:'Revido Kit'});
  const initial = await accent(header);
  const paper = await header.evaluate(element => getComputedStyle(element).backgroundColor);
  await page.getByRole('button',{name:'Grove',exact:true}).click();
  await expect.poll(() => accent(header)).not.toBe(initial);
  const grove = await accent(header);
  await expect(header).not.toHaveCSS('background-color',paper);
  await header.getByRole('link',{name:'Components',exact:true}).click();
  await expect(page).toHaveURL(/\/components$/);
  await expect.poll(() => accent(page.locator('.components-rail'))).toBe(grove);
  await page.reload();
  await expect.poll(() => accent(header)).toBe(grove);

  await page.setViewportSize({width:320,height:650});
  await page.evaluate(() => {document.documentElement.dir = 'rtl';});
  const styleButton = header.getByRole('button',{name:'Customize site theme'});
  await styleButton.focus();
  await expect(styleButton).toBeFocused();
  await styleButton.press('Enter');
  const appearance = page.getByRole('dialog',{name:'Site appearance'});
  await expect(appearance.getByRole('button',{name:'Grove',exact:true})).toHaveAttribute('aria-pressed','true');
  await appearance.getByRole('button',{name:'Ember',exact:true}).click();
  await expect.poll(() => accent(header)).not.toBe(grove);
  await appearance.getByRole('button',{name:'Dark mode'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.keyboard.press('Escape');
  await expect(appearance).toBeHidden();
  await expect(styleButton).toBeFocused();
  await header.getByRole('button',{name:'Search site'}).click();
  const search = page.getByRole('dialog',{name:'Search site'});
  await expect.poll(() => accent(search)).toBe(await accent(header));
  await expect(search.locator('.spotlight-field')).toHaveCSS('background-color',await header.evaluate(element => getComputedStyle(element).backgroundColor));
  await search.getByRole('button',{name:'Close search'}).click();
  await expect(search).toBeHidden();

  await styleButton.click();
  await appearance.getByRole('button',{name:'Light mode'}).click();
  await appearance.getByRole('button',{name:'Kit default'}).click();
  await expect.poll(() => accent(header)).toBe(initial);
  await expect(header).toHaveCSS('background-color',paper);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
