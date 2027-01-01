import {expect,test,type Locator} from '@playwright/test';

const accent = (locator: Locator) => locator.evaluate(element => getComputedStyle(element).getPropertyValue('--primary-text'));

/** The color a part stands on: its own, or the first one behind it. */
const surface = (locator: Locator) => locator.evaluate(element => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const {backgroundColor} = getComputedStyle(node);
    if (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(backgroundColor)) return backgroundColor;
  }
  return '';
});
/** What a token is in the theme of this part. */
const token = (locator: Locator, name: string) => locator.evaluate((element, variable) => {
  const probe = element.appendChild(document.createElement('i'));
  probe.style.backgroundColor = `var(${variable})`;
  const color = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return color;
}, name);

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

test('a theme from the panel dresses every route and the search, and resets on a phone', async ({page}) => {
  await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
  // Exercise a built site so a dev-server compile cannot stall client navigation.
  await page.goto('http://localhost:3188/');
  const header = page.getByRole('banner',{name:'Revido Kit'});
  const site = page.locator('.site');
  const initial = await accent(header);
  const paper = await site.evaluate(element => getComputedStyle(element).backgroundColor);
  const styleButton = header.getByRole('button',{name:'Customize site theme'});
  const appearance = page.getByRole('dialog',{name:'Site appearance'});
  await styleButton.click();
  await appearance.getByText('Grove',{exact:true}).click();
  await expect.poll(() => accent(header)).not.toBe(initial);
  const grove = await accent(header);
  await expect(site).not.toHaveCSS('background-color',paper);
  await page.keyboard.press('Escape');
  await expect(appearance).toBeHidden();
  await header.getByRole('link',{name:'Components',exact:true}).click();
  await expect(page).toHaveURL(/\/components$/);
  await page.reload();
  await expect.poll(() => accent(header)).toBe(grove);
  await expect.poll(() => accent(page.locator('.components-rail'))).toBe(grove);

  await page.setViewportSize({width:320,height:650});
  await page.evaluate(() => {document.documentElement.dir = 'rtl';});
  await styleButton.focus();
  await expect(styleButton).toBeFocused();
  await styleButton.press('Enter');
  await expect(appearance.getByRole('radio',{name:/Grove/})).toBeChecked();
  // Arrow keys move and choose, like any radio group.
  await appearance.getByRole('radio',{name:/Grove/}).focus();
  await page.keyboard.press('ArrowDown');
  await expect(appearance.getByRole('radio',{name:/Ember/})).toBeChecked();
  await expect.poll(() => accent(header)).not.toBe(grove);
  await appearance.getByText('Dark',{exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.keyboard.press('Escape');
  await expect(appearance).toBeHidden();
  await expect(styleButton).toBeFocused();
  await header.getByRole('button',{name:'Search site'}).click();
  const search = page.getByRole('dialog',{name:'Search site'});
  await expect.poll(() => accent(search)).toBe(await accent(header));
  // The field stands on the raised surface of the theme that is on, as the panel around it.
  const field = search.locator('.spotlight-field');
  await expect.poll(() => surface(field)).toBe(await token(header, '--background-dialog'));
  await expect.poll(() => accent(field)).toBe(await accent(header));
  await search.getByRole('button',{name:'Close search'}).click();
  await expect(search).toBeHidden();

  await styleButton.click();
  await appearance.getByText('Light',{exact:true}).click();
  await appearance.getByText('Kit default',{exact:true}).click();
  await expect.poll(() => accent(header)).toBe(initial);
  await expect(site).toHaveCSS('background-color',paper);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
