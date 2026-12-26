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

const values = (page: Page, group: string) => page.getByRole('complementary',{name:'Theme values'}).getByRole('group',{name:new RegExp(`^${group}`)});
const openValues = (page: Page, group: string) => page.getByRole('complementary',{name:'Theme values'}).getByRole('button',{name:new RegExp(`^${group}`)}).click();
const setFor = (page: Page, mode: string) => page.getByRole('radiogroup',{name:'Set shadows, lines and parts for'}).getByRole('radio',{name:mode}).click();

test('the mode control decides which mode a value changes, and always shows that mode', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/playground?show=chat-thread&border.strong.light=0.6');
  await ready(page);
  await openValues(page,'Lines');
  const strong = values(page,'Lines').getByRole('slider',{name:/Strong/});
  await expect(page.locator('[data-look=theme-dark]')).toHaveCount(0);
  await setFor(page,'Dark');
  await expect(page.locator('[data-look=theme-dark]')).toBeVisible();
  await expect(strong).toHaveAccessibleName('Strong, dark mode 1');
  await strong.press('ArrowLeft');
  await expect(page).toHaveURL(/border\.strong\.light=0\.6&border\.strong\.dark=0\.9&mode=both$/);
  await expect(page.locator('.code-block')).toContainText('border: { strong: { light: 0.6, dark: 0.9 } }');
  await setFor(page,'Both modes');
  await expect(strong).toHaveAccessibleName('Strong 0.6 light, 0.9 dark');
  await strong.press('ArrowRight');
  await expect(strong).toHaveAccessibleName('Strong 0.7');
  await expect(page).toHaveURL(/border\.strong=0\.7&mode=both$/);
  // Going back to one mode on screen takes the control along, so a change never lands out of sight.
  await setFor(page,'Dark');
  await page.getByRole('radiogroup',{name:'Mode',exact:true}).getByRole('radio',{name:'Light'}).click();
  await expect(strong).toHaveAccessibleName('Strong, light mode 0.7');
});

test('conversation and sidebar values reach the preview, per mode', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/playground?show=chat-thread,sidebar&mode=both&chat.incoming.light=brand');
  await ready(page);
  const incoming = (variant: string) => page.locator(`[data-look=${variant}] [data-slot=chat-bubble]`).first().evaluate(bubble => getComputedStyle(bubble).backgroundColor);
  expect(await incoming('theme-light')).not.toBe(await incoming('kit-light'));
  expect(await incoming('theme-dark')).toBe(await incoming('kit-dark'));

  // Different values leave the list empty, so the light value can be chosen for both.
  await openValues(page,'Messages');
  const received = values(page,'Messages').getByRole('button',{name:/Received/});
  await expect(received).toHaveAccessibleName(/brand light, raised dark/);
  // A scroll closes the list. Focus scrolls the button into view, so open the list only once the page stands still.
  await received.focus();
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    for (let still = 0, last = scrollY; still < 5; last = scrollY) { await frame(); still = scrollY === last ? still + 1 : 0; }
  });
  await received.press('Enter');
  await page.getByRole('option',{name:'Brand',exact:true}).press('Enter');
  await expect(page).toHaveURL(/chat\.incoming=brand&mode=both$/);
  await expect.poll(async () => await incoming('theme-dark') === await incoming('kit-dark')).toBe(false);

  const marker = (variant: string) => page.locator(`[data-look=${variant}] [data-slot=sidebar-indicator]`).evaluate(item => getComputedStyle(item,'::before').width);
  await openValues(page,'Sidebar');
  await values(page,'Sidebar').getByRole('slider',{name:/marker/}).press('End');
  await expect.poll(() => marker('theme-light')).toBe('6px');
  expect(await marker('kit-light')).toBe('0px');
  await expect(page).toHaveURL(/sidebar\.marker=6/);
  await expect(page.getByRole('button',{name:'Sidebar 1 changed'})).toBeVisible();
});

test('a screen fills the window in one theme, without the page around it', async ({page}) => {
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/playground?show=inbox,button&screen=1&frame.inset=8&mode=dark');
  await ready(page);
  await expect(page.locator('[data-specimen]')).toHaveCount(1);
  await expect(page.getByRole('heading',{level:1})).toHaveCount(0);
  await expect(page.getByRole('complementary',{name:'Theme values'})).toHaveCount(0);
  expect(await page.locator('[data-slot=app-frame]').boundingBox()).toEqual({x:0,y:0,width:1280,height:800});
  expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([1280,800]);
});

test('Raised sheet fills in values that reach the app frame', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/playground?show=inbox&compare=0');
  await ready(page);
  const sheet = page.getByRole('button',{name:'Raised sheet'});
  await sheet.click();
  await expect(sheet).toHaveAttribute('aria-pressed','true');
  await expect(page).toHaveURL(/frame\.inset=8/);
  await expect(page.locator('.code-block')).toContainText('frame: { inset: 8 }');
  await expect.poll(() => page.locator('[data-look=theme-light] [data-slot=app-frame-content]').evaluate(content => getComputedStyle(content.parentElement!).paddingTop)).toBe('8px');
});

test('category colors are one text field', async ({page}) => {
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/playground?show=badge');
  await ready(page);
  await openValues(page,'More colors');
  const field = values(page,'More colors').getByRole('textbox',{name:/categor/i});
  await field.fill('#7c3aed, #0d94');
  // Half a color is not a change yet.
  await expect(page).toHaveURL(/show=badge$/);
  await field.fill('#7c3aed, #0d9488');
  await expect(page).toHaveURL(/colors\.categories=7C3AED,0D9488$/);
  await expect(page.locator('.code-block')).toContainText('categories: ["#7C3AED", "#0D9488"]');
});
