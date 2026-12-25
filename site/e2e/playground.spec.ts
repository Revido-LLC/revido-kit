import {expect,test,type Page} from '@playwright/test';

const ready = (page: Page) => expect(page.locator('[data-playground][data-ready=true]')).toBeVisible({timeout:60_000});
const corner = (page: Page, variant: string) => page.locator(`[data-look=${variant}]`).getByRole('button',{name:'Save'}).evaluate(button => getComputedStyle(button).borderRadius);

test('a link opens a component in its theme beside the unchanged Kit', async ({page}) => {
  await page.goto('/playground?show=button&radius.button=8&mode=both');
  await ready(page);
  await expect(page.locator('[data-specimen=button] [data-look]')).toHaveCount(4);
  for (const mode of ['light','dark']) {
    expect(await corner(page,`theme-${mode}`)).toBe('8px');
    expect(await corner(page,`kit-${mode}`)).toBe('9999px');
  }
  await expect(page.locator('[data-ignored]')).toHaveCount(0);
});

test('the controls change the preview, the address and the code', async ({page,context}) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/playground?show=button');
  await ready(page);
  await page.getByRole('button',{name:'Softer'}).click();
  await expect.poll(() => corner(page,'theme-light')).toBe('8px');
  await expect(page).toHaveURL(/radius\.button=8&radius\.badge=6/);
  await page.getByRole('group',{name:'Corners'}).getByRole('slider',{name:/Buttons and tabs/}).press('ArrowRight');
  await expect.poll(() => corner(page,'theme-light')).toBe('9px');
  await expect(page.locator('.code-block')).toContainText('button: 9, badge: 6');
  await page.getByRole('button',{name:'Copy link'}).click();
  await expect(page.getByRole('button',{name:'Link copied'})).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('/playground?show=button&radius.button=9');
  await page.getByRole('button',{name:'Kit default'}).click();
  await expect(page).toHaveURL(/\/playground\?show=button$/);
});

test('a bare link shows only the components and names what it could not use', async ({page}) => {
  await page.goto('/playground?show=button,buton&radius.button=soft&bare=1');
  await ready(page);
  await expect(page.locator('[data-ignored]')).toHaveText('radius.button=soft, show=buton');
  await expect(page.getByRole('heading',{level:1})).toBeHidden();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(page.locator('[data-specimen]')).toHaveCount(1);
});

test('a phone shows the component first and keeps every value one tap away', async ({page}) => {
  await page.setViewportSize({width:375,height:760});
  await page.goto('/playground?show=button&radius.button=8');
  await ready(page);
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(page.locator('[data-look=theme-light]')).toBeVisible();
  await page.getByRole('button',{name:'Every value'}).click();
  await expect(page.getByRole('slider',{name:/Buttons and tabs/})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('a part is shown inside the component it belongs to', async ({page}) => {
  await page.goto('/playground?show=text-field,checklist&bare=1');
  await ready(page);
  await expect(page.locator('[data-problem]')).toHaveCount(0);
  await expect(page.locator('[data-specimen=text-field] [data-look=theme-light]').getByRole('textbox').first()).toBeVisible();
});

test('the arrow of a wrapped component picker stays at its end', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/playground');
  await ready(page);
  const field = page.locator('[data-slot=multi-combobox]').first();
  const [arrow, frame] = await Promise.all([field.getByRole('button',{name:/Show options/}).boundingBox(), field.getByRole('group').boundingBox()]);
  expect(frame!.height).toBeGreaterThan(44);
  expect(frame!.x + frame!.width - (arrow!.x + arrow!.width)).toBeLessThan(16);
});

test('it is only ready once the asked previews are on screen, and an empty choice stays empty', async ({page}) => {
  await page.goto('/playground?show=badge');
  await ready(page);
  // Records what is on screen each time the page says it is ready.
  await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('[data-playground]')!;
    const seen: number[] = [];
    Object.assign(window, {seen});
    new MutationObserver(() => { if (root.dataset.ready === 'true') seen.push(document.querySelectorAll('[data-example]').length); }).observe(document.body, {attributes: true, subtree: true, attributeFilter: ['data-ready']});
  });
  await page.getByText('Every example').click();
  await expect.poll(() => page.evaluate(() => (window as unknown as {seen: number[]}).seen.length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as unknown as {seen: number[]}).seen[0])).toBeGreaterThan(1);
  await page.getByRole('button',{name:/Remove/}).first().click();
  await expect(page.getByText('Choose a component to see it in this theme.')).toBeVisible();
  await expect(page).toHaveURL(/show=&examples=1$/);
  await page.reload();
  await expect(page.getByText('Choose a component to see it in this theme.')).toBeVisible();
});
