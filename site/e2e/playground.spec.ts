import {expect,test,type Locator,type Page} from '@playwright/test';
import { expectCopied } from './clipboard';

// The built site: the editor works as fast as for people, and nothing is compiled while it measures its page.
test.use({baseURL:'http://localhost:3188'});

const ready = (page: Page) => expect(page.locator('[data-playground][data-ready=true]')).toBeVisible({timeout:60_000});
const open = async (page: Page, search = '', size = {width:1440,height:900}) => {
  await page.setViewportSize(size);
  await page.goto(`/playground${search}`);
  await ready(page);
};
/** The app in the editor. `theme` is the right side of a divider, or the only one. */
const stage = (page: Page, side = 'theme') => page.frameLocator(`iframe[data-side=${side}]`);
const panel = (page: Page) => page.getByRole('complementary',{name:'Theme values'});
const send = (page: Page, side?: string) => stage(page,side).getByRole('button',{name:'Send',exact:true});
const css = (target: Locator, property: string) => target.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
const choose = async (page: Page, target: Locator, name: string) => {
  await target.click();
  await expect(panel(page).getByRole('heading',{name})).toBeVisible({timeout:20_000});
};
const tile = (page: Page, group: string, name: string) => panel(page).getByRole('radiogroup',{name:group}).getByRole('radio',{name,exact:true});

test.describe('the editor', () => {
  test('opens on a real app at its own window size, and nothing needs fixing', async ({page}) => {
    await open(page);
    await expect(send(page)).toBeVisible();
    await expect(panel(page).getByText('Readable in light and dark')).toBeVisible();
    await expect(tile(page,'Start from','Kit')).toBeChecked();
    // The app gets a whole window, so its phone and desktop layouts are the real ones.
    expect(await stage(page).locator('body').evaluate(() => innerWidth)).toBeGreaterThanOrEqual(1040);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([1440,900]);
  });

  test('a click on a part shows its own values, and a change reaches the app and the address', async ({page}) => {
    await open(page);
    await choose(page,send(page),'Primary button');
    // Its own values, not the ones of the card or the page around it.
    await expect(panel(page).getByRole('slider')).toHaveCount(2);
    await panel(page).getByRole('button',{name:'12',exact:true}).click();
    await expect.poll(() => css(send(page),'border-top-left-radius')).toBe('12px');
    await panel(page).getByRole('slider',{name:/Corners/}).press('ArrowRight');
    await expect.poll(() => css(send(page),'border-top-left-radius')).toBe('13px');
    await expect(page).toHaveURL(/\?radius\.button=13$/);
    // The other buttons are marked, because the same value changes them.
    await expect.poll(() => stage(page).locator('[data-mark=shared]').count(),{timeout:20_000}).toBeGreaterThan(2);
    await expect(panel(page).getByText(/^Also changes ghost button/)).toBeVisible({timeout:20_000});
    await panel(page).getByRole('button',{name:'Back to the Kit theme'}).click();
    await expect(page).toHaveURL(/\/playground$/);
  });

  test('every part answers with its own name and values', async ({page}) => {
    await open(page,'?avatar.color=auto');
    await choose(page,stage(page).getByText('Can I also rent snowshoes for it?'),'Received message');
    await expect(panel(page).getByRole('slider',{name:/Corners/})).toBeVisible();
    await choose(page,stage(page).locator('[data-slot=avatar]').first(),'Avatar');
    await expect(panel(page).getByRole('button',{name:/Initials/})).toBeVisible();
    await choose(page,stage(page).getByPlaceholder('Search'),'Search field');
    await choose(page,stage(page).getByText('Snoozed',{exact:true}),'Menu item');
    // What it sits in is one click away.
    await panel(page).getByRole('button',{name:'Sidebar'}).click({timeout:20_000});
    await expect(panel(page).getByRole('heading',{name:'Sidebar'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel(page).getByRole('heading',{name:'Theme'})).toBeVisible();
  });

  test('a part that arrived after the page was measured answers with its own values', async ({page}) => {
    // A busy computer: the app is not to be seen yet when the editor tries out what each value changes.
    await page.addInitScript(() => {
      if (self === top) return;
      const late = document.createElement('style');
      late.textContent = '[data-slot=stage-page] *{opacity:0!important}';
      const state = Object.assign(window,{late,hides:true,measured:0});
      const set = Element.prototype.setAttribute;
      Element.prototype.setAttribute = function(name, value) {
        if (name === 'data-measuring') {
          state.measured = performance.now();
          if (state.hides) document.head.append(late);
        }
        set.call(this,name,value);
      };
    });
    await open(page);
    const inside = page.frames().find(frame => frame.url().includes('/playground/stage'))!;
    await expect.poll(() => inside.evaluate(() => {
      const {measured} = window as unknown as {measured:number};
      return measured > 0 && performance.now() - measured > 700;
    }),{timeout:20_000}).toBe(true);
    await inside.evaluate(() => {
      const state = window as unknown as {late:HTMLElement;hides:boolean};
      state.hides = false;
      state.late.remove();
    });
    await choose(page,send(page),'Primary button');
    await expect(panel(page).getByRole('slider')).toHaveCount(2);
    // Then the rest of the page is looked at again, so it also says what else a value changes and what the part sits in.
    await expect(panel(page).getByRole('group',{name:'Part of'})).toBeVisible({timeout:20_000});
  });

  test('a part chosen while the page is still being measured gets the whole answer, also when it came too late for that', async ({page}) => {
    // The app is not to be seen when the measuring begins, and the measuring waits half way until the part is chosen.
    await page.addInitScript(() => {
      if (self === top) return;
      const late = document.createElement('style');
      late.textContent = '[data-slot=stage-page] *{opacity:0!important}';
      const state = Object.assign(window,{began:false,chosen:false});
      const set = Element.prototype.setAttribute;
      Element.prototype.setAttribute = function(name, value) {
        if (name === 'data-measuring' && !state.began) document.head.append(late);
        set.call(this,name,value);
      };
      const idle = window.requestIdleCallback.bind(window);
      window.requestIdleCallback = (work, options) => idle(() => {
        if (state.began && !state.chosen) {
          window.requestIdleCallback(work,options);
          return;
        }
        work({didTimeout:true,timeRemaining:() => 0} satisfies IdleDeadline);
        if (document.head.contains(late)) {
          state.began = true;
          late.remove();
        }
      },{timeout:50});
    });
    await open(page);
    const inside = page.frames().find(frame => frame.url().includes('/playground/stage'))!;
    await expect.poll(() => inside.evaluate(() => (window as unknown as {began:boolean}).began),{timeout:20_000}).toBe(true);
    await choose(page,send(page),'Primary button');
    await inside.evaluate(() => { (window as unknown as {chosen:boolean}).chosen = true; });
    await expect(panel(page).getByRole('group',{name:'Part of'})).toBeVisible({timeout:20_000});
  });

  test('something the app hides under the pointer can still be chosen, and small parts are a click away', async ({page}) => {
    await open(page);
    const row = stage(page).locator('[data-slot=conversation-row]').nth(2);
    await choose(page,row.locator('[data-slot=badge]'),'Badge');
    await panel(page).getByRole('group',{name:'Part of'}).getByRole('button',{name:'Conversation',exact:true}).click({timeout:20_000});
    await expect(panel(page).getByRole('heading',{name:'Conversation'})).toBeVisible();
    await panel(page).getByRole('group',{name:'Inside it'}).getByRole('button',{name:'Badge'}).click({timeout:20_000});
    await expect(panel(page).getByRole('heading',{name:'Badge'})).toBeVisible();
    // The buttons that cover the badge stay away while choosing, and are back when the app is used.
    const buttons = stage(page).locator('[data-slot=conversation-row-actions]').nth(2);
    await row.hover();
    await expect.poll(() => css(buttons,'opacity')).toBe('0');
    await page.getByRole('radio',{name:'Use the app'}).click();
    await row.hover();
    await expect.poll(() => css(buttons,'opacity')).toBe('1');
  });

  test('looking for values leaves the app exactly as it was', async ({page}) => {
    await open(page,'?shadow.button=1.5&frame.inset=8');
    const scope = stage(page).locator('[data-slot=kit-theme-scope]').first();
    const before = await scope.getAttribute('style');
    await scope.evaluate(element => {
      const seen: string[] = [];
      Object.assign(window,{seen});
      element.ownerDocument.addEventListener('transitionrun', event => { if (!(event.target as Element).closest('[data-stage-marks]')) seen.push(event.propertyName); });
    });
    await choose(page,stage(page).locator('[data-slot=thread-header]'),'Conversation header');
    await page.mouse.move(1300,880);
    await expect(panel(page).getByText('Part of')).toBeVisible({timeout:20_000});
    expect(await scope.getAttribute('style')).toBe(before);
    expect(await stage(page).locator('[style=""]').count()).toBe(0);
    expect(await scope.evaluate(() => document.documentElement.hasAttribute('data-measuring'))).toBe(false);
  });

  test('clicks choose, or use the app when asked to', async ({page}) => {
    await open(page);
    const folder = stage(page).getByText('Snoozed',{exact:true});
    const title = (name: string) => stage(page).getByRole('heading',{level:1,name});
    await folder.click();
    await expect(panel(page).getByRole('heading',{level:2})).not.toHaveText('Theme',{timeout:20_000});
    await expect(title('Inbox')).toBeVisible();
    await page.getByRole('radio',{name:'Use the app'}).click();
    await expect(panel(page).getByRole('heading',{name:'Theme'})).toBeVisible();
    await folder.click();
    await expect(title('Snoozed')).toBeVisible();
  });

  test('a late answer about a part does not open it again', async ({page}) => {
    await open(page);
    await choose(page,send(page),'Primary button');
    await panel(page).getByRole('button',{name:'Theme',exact:true}).click();
    await expect(panel(page).getByRole('heading',{name:'Theme'})).toBeVisible();
    await send(page).evaluate(() => parent.postMessage({kit:'known',part:{place:'late',name:'Late part',values:[],inside:[],holds:[]}},location.origin));
    await page.waitForTimeout(500);
    await expect(panel(page).getByRole('heading',{level:2})).toHaveText('Theme');
  });

  test('the big choices set many values, and undo names and reverses them', async ({page}) => {
    await open(page);
    await tile(page,'Start from','Sheet').click();
    await expect(page).toHaveURL(/frame\.inset=8/);
    await expect(tile(page,'Start from','Sheet')).toBeChecked();
    await tile(page,'Corners','Square').click();
    await expect.poll(() => css(send(page),'border-top-left-radius')).toBe('0px');
    await tile(page,'Depth','Flat').click();
    await expect(tile(page,'Depth','Flat')).toBeChecked();
    await expect(page.getByRole('banner').getByRole('status')).toHaveText('Depth flat');
    await page.keyboard.press('Control+z');
    await expect(tile(page,'Depth','Flat')).not.toBeChecked();
    await page.keyboard.press('Control+z');
    await expect(tile(page,'Corners','Square')).not.toBeChecked();
    await expect(tile(page,'Start from','Sheet')).toBeChecked();
    await page.keyboard.press('Control+y');
    await expect(tile(page,'Corners','Square')).toBeChecked();
    // Also with the keyboard inside the app.
    await stage(page).locator('body').press('Control+z');
    await expect(tile(page,'Corners','Square')).not.toBeChecked();
  });

  test('a drag on a slider is one step back', async ({page}) => {
    await open(page);
    await choose(page,send(page),'Primary button');
    const thumb = (await panel(page).getByRole('group',{name:/Depth/}).locator('[data-slot=slider-thumb]').boundingBox())!;
    await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
    await page.mouse.down();
    await page.mouse.move(thumb.x + 60, thumb.y + thumb.height / 2);
    await expect(page).toHaveURL(/shadow\.button=/);
    const early = page.url();
    // Holding still for a while does not end the drag.
    await page.waitForTimeout(1000);
    await page.mouse.move(thumb.x + 120, thumb.y + thumb.height / 2, {steps:4});
    await page.mouse.up();
    await expect(page).not.toHaveURL(early);
    await page.getByRole('button',{name:'Undo',exact:true}).click();
    await expect(page).toHaveURL(/\/playground$/);
  });

  test('a font reaches the app and the code says how to load it', async ({page}) => {
    await open(page);
    await panel(page).getByRole('button',{name:/Font/}).click();
    await page.getByRole('option',{name:/Manrope/}).click();
    await expect.poll(() => css(send(page),'font-family')).toContain('Manrope');
    await expect.poll(() => stage(page).locator('body').evaluate(() => document.fonts.check('16px "Manrope Variable"','Send'))).toBe(true);
    await page.getByRole('button',{name:'Use theme'}).click();
    await page.getByRole('radio',{name:'Code'}).click();
    await expect(page.getByRole('dialog')).toContainText('@fontsource-variable/manrope');
  });

  test('a color that is hard to see is named, with one click to a better one', async ({page}) => {
    await open(page);
    const color = panel(page).getByRole('textbox',{name:'Brand color'});
    await color.fill('#FACC');
    // Half a color is not a change yet.
    await expect(color).toHaveAttribute('aria-invalid','true');
    await expect(page).toHaveURL(/\/playground$/);
    await color.fill('#FACC15');
    await expect(panel(page).getByText('Buttons are hard to see on the light page')).toBeVisible();
    await expect(panel(page).getByRole('button',{name:'1 thing to fix'})).toBeVisible();
    await panel(page).getByRole('button',{name:/^Use #/}).click();
    await expect(panel(page).getByText('Readable in light and dark')).toBeVisible();
    await page.getByRole('button',{name:'Undo',exact:true}).click();
    await expect(page).toHaveURL(/colors\.brand=FACC15$/);
  });

  test('split shows dark and light at once, with a divider that moves', async ({page}) => {
    await open(page,'?mode=both&radius.button=12');
    expect(await css(stage(page,'dark').locator('[data-slot=stage-page]'),'background-color')).not.toBe(await css(stage(page).locator('[data-slot=stage-page]'),'background-color'));
    expect(await css(send(page,'dark'),'border-top-left-radius')).toBe('12px');
    const divider = page.getByRole('slider',{name:'Dark and light'});
    await divider.press('End');
    await expect(divider).toHaveAttribute('aria-valuenow','98');
    // A part chosen on one side is marked on both.
    await choose(page,send(page,'dark'),'Primary button');
    await expect(stage(page).locator('[data-mark=selected]')).toBeVisible();
    await expect(stage(page,'dark').locator('[data-mark=selected]')).toBeVisible();
  });

  test('both sides of a divider scroll together, also one that comes later', async ({page}) => {
    await open(page,'?show=card,calendar,callout,sidebar,chat-thread,filter-bar&examples=1');
    const top = (side: string) => stage(page,side).locator('body').evaluate(() => Math.round(document.scrollingElement!.scrollTop));
    // Like a person: a side only leads once its wheel, a key or a press was used.
    const scroll = (side: string, to: number) => stage(page,side).locator('body').evaluate((_, y) => { window.dispatchEvent(new WheelEvent('wheel')); scrollTo(0,y); }, to);
    await scroll('theme',500);
    await expect.poll(() => top('theme')).toBe(500);
    await page.getByRole('radiogroup',{name:'Mode'}).getByRole('radio',{name:'Split'}).click();
    await expect.poll(() => top('dark').catch(() => 0),{timeout:30_000}).toBe(500);
    await scroll('dark',300);
    await expect.poll(() => top('theme')).toBe(300);
    expect(await top('dark')).toBe(300);
    // Other content can start scrolled down; a side that comes after it starts there too.
    await page.getByRole('radiogroup',{name:'Mode'}).getByRole('radio',{name:'Light'}).click();
    await page.getByText('All examples').click();
    await ready(page);
    const now = await top('theme');
    expect(now).toBeGreaterThan(0);
    await page.getByRole('radiogroup',{name:'Mode'}).getByRole('radio',{name:'Split'}).click();
    await expect.poll(() => top('dark').catch(() => 0),{timeout:30_000}).toBe(now);
  });

  test('a side that comes later goes to where the conversation was left', async ({page}) => {
    await open(page,'',{width:1440,height:560});
    const thread = (side: string) => stage(page,side).locator('[data-slot=conversation-log]').evaluate(element => Math.round(element.scrollTop));
    // It starts at the last message.
    await expect.poll(() => thread('theme')).toBeGreaterThan(60);
    await stage(page).getByText('Can I also rent snowshoes for it?').hover();
    await page.mouse.wheel(0,-2000);
    await expect.poll(() => thread('theme')).toBe(0);
    await page.getByRole('radiogroup',{name:'Mode'}).getByRole('radio',{name:'Split'}).click();
    await expect(stage(page,'dark').getByText('Can I also rent snowshoes for it?')).toBeVisible({timeout:30_000});
    await expect.poll(() => thread('dark')).toBe(0);
    await page.waitForTimeout(500);
    expect([await thread('theme'), await thread('dark')]).toEqual([0,0]);
  });

  test('a scroll that nobody made by hand stays, like the one of find in page', async ({page}) => {
    await open(page,'',{width:1440,height:560});
    const log = stage(page).locator('[data-slot=conversation-log]');
    await expect.poll(() => log.evaluate(element => element.scrollTop)).toBeGreaterThan(60);
    await log.evaluate(element => { element.scrollTop = 0; });
    await page.waitForTimeout(500);
    expect(await log.evaluate(element => element.scrollTop)).toBe(0);
  });

  test('before and after puts the Kit next to the theme', async ({page}) => {
    await open(page,'?radius.button=12');
    await page.getByRole('button',{name:'Before and after'}).click();
    await expect(page).toHaveURL(/compare=1/);
    await expect.poll(() => css(send(page,'kit'),'border-top-left-radius'),{timeout:30_000}).toBe('8px');
    expect(await css(send(page),'border-top-left-radius')).toBe('12px');
    await page.getByRole('button',{name:'Before and after'}).click();
    await expect(page.locator('iframe')).toHaveCount(1);
  });

  test('a phone window shows the phone layout', async ({page}) => {
    await open(page,'?phone=1');
    expect(await stage(page).locator('body').evaluate(() => innerWidth)).toBe(390);
    await expect(send(page)).toHaveCount(0);
  });

  test('a value can differ per mode, and the mode it changes is on screen', async ({page}) => {
    await open(page,'?border.strong.light=0.6');
    await panel(page).getByRole('button',{name:/^All settings/}).click();
    await panel(page).getByRole('button',{name:/^Lines/}).click();
    const strong = panel(page).getByRole('slider',{name:/^Strong/});
    await panel(page).getByRole('radio',{name:'Dark'}).click();
    await expect(page.getByRole('radiogroup',{name:'Mode'}).getByRole('radio',{name:'Dark'})).toBeChecked();
    await expect(strong).toHaveAccessibleName('Strong, dark mode 1');
    await strong.press('ArrowLeft');
    await expect(page).toHaveURL(/border\.strong\.light=0\.6&border\.strong\.dark=0\.9&mode=dark$/);
    await panel(page).getByRole('radio',{name:'Both'}).click();
    await expect(strong).toHaveAccessibleName('Strong 0.6 light, 0.9 dark');
    await strong.press('ArrowRight');
    await expect(page).toHaveURL(/border\.strong=0\.7&mode=dark$/);
    await panel(page).getByRole('radio',{name:'Dark'}).click();
    // Another mode on screen takes the control along, so a change never lands out of sight.
    await page.getByRole('radiogroup',{name:'Mode'}).getByRole('radio',{name:'Light'}).click();
    await expect(strong).toHaveAccessibleName('Strong, light mode 0.7');
  });

  test('category colors are one text field', async ({page}) => {
    await open(page);
    await panel(page).getByRole('button',{name:/^All settings/}).click();
    await panel(page).getByRole('button',{name:'Colors',exact:true}).click();
    const field = panel(page).getByRole('textbox',{name:/categor/i});
    await field.fill('#7c3aed, #0d94');
    await expect(page).toHaveURL(/\/playground$/);
    await field.fill('#7c3aed, #0d9488');
    await expect(page).toHaveURL(/colors\.categories=7C3AED,0D9488$/);
  });

  test('the theme leaves as text for an agent, code, CSS, JSON or a link', async ({page,context}) => {
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await open(page,'?radius.button=9&name=Spoke%20Workshop');
    await page.getByRole('button',{name:'Use theme'}).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('name: "spoke-workshop"');
    await expectCopied(page, () => dialog.getByRole('button',{name:/^(Copy|Copied)$/}).click(), text => expect(text).toContain('/playground?radius.button=9&name=Spoke%20Workshop'));
    for (const [form, text] of [['Code','radius: { button: 9 }'],['CSS','--radius-button: 0.5625rem'],['JSON','"button": 9']] as const) {
      await dialog.getByRole('radio',{name:form}).click();
      await expect(dialog).toContainText(text);
    }
    await dialog.getByRole('button',{name:'Close'}).click();
    await expectCopied(page, () => page.getByRole('button',{name:/^(Share|Link copied)$/}).click(), text => expect(text).toMatch(/^http.*\/playground\?radius\.button=9&name=Spoke%20Workshop$/));
  });

  test('a pasted color only changes the brand color', async ({page}) => {
    await open(page,'?radius.button=12');
    await panel(page).getByRole('button',{name:'Paste a theme'}).click();
    await page.getByRole('dialog').getByRole('textbox').fill('#be2363');
    await page.getByRole('dialog').getByRole('button',{name:'Use this'}).click();
    await expect(page).toHaveURL(/\?radius\.button=12&colors\.brand=BE2363$/);
  });

  test('a theme of another kit can be pasted, and undone', async ({page}) => {
    await open(page);
    await panel(page).getByRole('button',{name:'Paste a theme'}).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox').fill('nothing useful');
    await expect(dialog.getByRole('button',{name:'Use this'})).toBeDisabled();
    await dialog.getByRole('textbox').fill(':root { --primary: #0F766E; --radius: 0.5rem; }');
    await dialog.getByRole('button',{name:'Use this'}).click();
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/colors\.brand=0F766E/);
    await page.getByRole('button',{name:'Undo',exact:true}).click();
    await expect(page).toHaveURL(/\/playground$/);
  });

  test('any screen or component can be on the stage, and it is only ready once that is drawn', async ({page}) => {
    await open(page);
    await page.getByRole('button',{name:/On the stage/}).click();
    await page.getByPlaceholder('Search screens and components').fill('badge');
    await page.getByRole('option',{name:'Badge',exact:true}).click();
    await expect(page).toHaveURL(/show=badge$/);
    await ready(page);
    await expect(stage(page).locator('[data-specimen=badge] [data-slot=badge]').first()).toBeVisible();
    await expect(send(page)).toHaveCount(0);
    await page.getByText('All examples').click();
    await expect(page).toHaveURL(/show=badge&examples=1$/);
    await ready(page);
    expect(await stage(page).locator('[data-specimen=badge] h3').count()).toBeGreaterThan(1);
    await page.goto('/playground?show=');
    await ready(page);
    await expect(stage(page).getByText('Choose something to see it in this theme.')).toBeVisible();
  });

  test('a small component stands in the middle, on the stage and in the plain view', async ({page}) => {
    const offCenter = (preview: Locator) => preview.evaluate(element => {
      const own = element.getBoundingClientRect(), place = element.parentElement!.getBoundingClientRect();
      return Math.round(Math.abs(own.left + own.right - place.left - place.right));
    });
    await open(page,'?show=button');
    await expect.poll(() => offCenter(stage(page).locator('.preview-stage').first())).toBeLessThanOrEqual(1);
    await page.goto('/playground?show=button&bare=1');
    await expect(page.locator('.preview-stage').first()).toBeVisible({timeout:60_000});
    expect(await offCenter(page.locator('.preview-stage').first())).toBeLessThanOrEqual(1);
  });

  test('it works with the keyboard alone', async ({page}) => {
    await open(page);
    await send(page).focus();
    await page.keyboard.press('Enter');
    await expect(panel(page).getByRole('heading',{name:'Primary button'})).toBeFocused({timeout:20_000});
    await page.keyboard.press('Escape');
    await expect(panel(page).getByRole('heading',{name:'Theme'})).toBeFocused();
    await tile(page,'Corners','Pill').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(tile(page,'Corners','Round')).toBeFocused();
    await expect(tile(page,'Corners','Round')).toBeChecked();
  });

  test('a link names what it could not use, and a reload keeps the theme', async ({page}) => {
    await open(page,'?radius.button=soft&radius.badge=4');
    await expect(page.locator('[data-ignored]')).toHaveText('radius.button=soft');
    await choose(page,send(page),'Primary button');
    await panel(page).getByRole('button',{name:'12',exact:true}).click();
    await expect(page.locator('[data-ignored]')).toHaveCount(0);
    await expect(page).toHaveURL(/radius\.button=12&radius\.badge=4$/);
    await page.reload();
    await ready(page);
    expect(await css(send(page),'border-top-left-radius')).toBe('12px');
  });
});

test.describe('the editor on a phone', () => {
  test.use({hasTouch:true,viewport:{width:390,height:844}});
  test('the app is on top and the controls slide up when a part is tapped', async ({page}) => {
    await open(page,'',{width:390,height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const height = async () => (await panel(page).boundingBox())!.height;
    expect(await height()).toBeLessThan(120);
    await stage(page).getByText('Riverside Hiking Club').tap();
    await expect(panel(page).getByRole('heading',{name:'Conversation'})).toBeAttached({timeout:20_000});
    await expect.poll(height).toBeGreaterThan(300);
    // The click of a tap must not reach the app that comes free under the sheet, which would open it again.
    for (let time = 0; time < 4; time++) {
      await panel(page).getByRole('button',{name:'Conversation'}).tap();
      await expect.poll(height).toBeLessThan(120);
      await page.waitForTimeout(400);
      expect(await height()).toBeLessThan(120);
      if (time === 3) break;
      await panel(page).getByRole('button',{name:'Change: conversation'}).tap();
      await expect.poll(height).toBeGreaterThan(380);
    }
    await page.getByRole('button',{name:'More'}).tap();
    await page.getByRole('menuitem',{name:'Dark'}).tap();
    await expect(page).toHaveURL(/mode=dark$/);
  });
});

test.describe('the plain views for scripts', () => {
  const corner = (page: Page, variant: string) => page.locator(`[data-look=${variant}]`).getByRole('button',{name:'Save'}).evaluate(button => getComputedStyle(button).borderRadius);

  test('a bare link shows components in their theme beside the unchanged Kit', async ({page}) => {
    await open(page,'?show=button&radius.button=12&mode=both&bare=1');
    await expect(page.locator('[data-specimen=button] [data-look]')).toHaveCount(4);
    for (const mode of ['light','dark']) {
      expect(await corner(page,`theme-${mode}`)).toBe('12px');
      expect(await corner(page,`kit-${mode}`)).toBe('8px');
    }
    await expect(page.locator('[data-ignored]')).toHaveCount(0);
  });

  test('a bare link shows only the components and names what it could not use', async ({page}) => {
    await open(page,'?show=button,buton&radius.button=soft&bare=1');
    await expect(page.locator('[data-ignored]')).toHaveText('radius.button=soft, show=buton');
    await expect(page.getByRole('heading',{level:1})).toHaveCount(0);
    await expect(page.getByRole('navigation')).toHaveCount(0);
    await expect(page.locator('[data-specimen]')).toHaveCount(1);
  });

  test('a part is shown inside the component it belongs to', async ({page}) => {
    await open(page,'?show=text-field,checklist&bare=1');
    await expect(page.locator('[data-problem]')).toHaveCount(0);
    await expect(page.locator('[data-specimen=text-field] [data-look=theme-light]').getByRole('textbox').first()).toBeVisible();
  });

  test('conversation and sidebar values reach the preview, per mode', async ({page}) => {
    await open(page,'?show=chat-thread,sidebar&mode=both&chat.incoming.light=brand&sidebar.marker=6&bare=1');
    const incoming = (variant: string) => page.locator(`[data-look=${variant}] [data-slot=chat-bubble]`).first().evaluate(bubble => getComputedStyle(bubble).backgroundColor);
    expect(await incoming('theme-light')).not.toBe(await incoming('kit-light'));
    expect(await incoming('theme-dark')).toBe(await incoming('kit-dark'));
    const marker = (variant: string) => page.locator(`[data-look=${variant}] [data-slot=sidebar-indicator]`).evaluate(item => getComputedStyle(item,'::before').width);
    expect(await marker('theme-light')).toBe('6px');
    expect(await marker('kit-light')).toBe('0px');
  });

  test('a screen fills the window in one theme, without the page around it', async ({page}) => {
    await open(page,'?show=inbox,button&screen=1&frame.inset=8&mode=dark',{width:1280,height:800});
    await expect(page.locator('[data-specimen]')).toHaveCount(1);
    // The app has drawn its own title, and the only one: the playground's is gone.
    await expect(page.locator('[data-specimen]').getByRole('heading',{level:1,name:'Inbox'})).toBeVisible();
    await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
    await expect(page.getByRole('complementary',{name:'Theme values'})).toHaveCount(0);
    expect(await page.locator('[data-slot=app-frame]').boundingBox()).toEqual({x:0,y:0,width:1280,height:800});
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([1280,800]);
  });
});
