import {test,expect} from '@playwright/test';

test('navigation and theme persist across the public site',async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('banner', {name: 'Revido Kit'})).toHaveCount(1);
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Components'}).click();
  await expect(page).toHaveURL(/\/components$/);
  await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Components'})).toHaveAttribute('aria-current','page');
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Quickstart'}).click();
  await expect(page).toHaveURL(/\/docs$/);
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(page.locator('.site')).toHaveAttribute('data-theme','dark');
  await page.getByRole('link',{name:/Start building/}).click();
  await expect(page).toHaveURL(/\/build$/);
  await expect(page.locator('.site')).toHaveAttribute('data-theme','dark');
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
});

test('mobile navigation opens, follows a link, and closes',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/');
  const toggle=page.getByRole('button',{name:'Open navigation'});
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await toggle.click();
  // The dropdown is a Kit Popover, not a hand-rolled hidden <nav>.
  await expect(page.locator('[data-slot="popover"]')).toBeVisible();
  const nav=page.getByRole('navigation',{name:'Mobile navigation'});
  await expect(nav).toBeVisible();
  await nav.getByRole('link',{name:'Examples'}).click();
  await expect(page).toHaveURL(/\/examples$/);
  await expect(page.getByRole('button',{name:'Open navigation'})).toHaveAttribute('aria-expanded','false');
  await expect(nav).toBeHidden();
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
});

test('footer uses the Kit link for safe external navigation',async({page})=>{
  await page.goto('/');
  const link=page.getByRole('link',{name:/Meet Revido/});
  await expect(link).toHaveAttribute('data-slot','link');
  await expect(link).toHaveAttribute('href','https://revido.co');
  await expect(link).toHaveAttribute('target','_blank');
  await expect(link).toHaveAttribute('rel','noopener noreferrer');
});

test('keyboard users can skip to the main content on every public route', async ({page}) => {
  for (const route of ['/', '/components', '/components/button', '/examples', '/docs', '/build', '/share', '/preview/model-picker/0']) {
    await page.goto(route);
    const skip = page.getByRole('link', {name: 'Skip to content'});
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();
  }
});

test('the skip link focuses the quickstart before scripts load', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false});
  try {
    await page.goto('http://localhost:3188/docs');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link',{name:'Skip to content'});
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();
  } finally {
    await page.close();
  }
});

test('quickstart puts the versioned install command up front and copies it',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/docs');
  await expect(page.getByRole('heading',{name:'Quickstart',level:1})).toBeVisible();
  const command=page.locator('.install-command code');
  await expect(command).toHaveText(/^npm install --save-exact @revido(?:-llc)?\/kit@\d+\.\d+\.\d+$/);
  await page.getByRole('button',{name:'Copy install command'}).click();
  await expect(page.getByRole('button',{name:'Copied'})).toBeVisible();
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(await command.textContent());
});
