import {expect, test} from '@playwright/test';
import { expectCopied } from './clipboard';

test('the address preview uses the edge country and opens flagged choices on focus', async ({page}) => {
  await page.route('**/api/country', route => route.fulfill({json:{country:'NL'}}));
  // The built site: a dev server that compiles the page for the first time takes most of the time there is.
  await page.goto('http://localhost:3188/components/address-fields');
  const preview = page.getByRole('region', {name:'Start with the visitor’s country'});
  const country = preview.getByRole('combobox', {name:'Country'});
  // Examples are drawn one after another once the page is idle.
  await expect(country).toHaveValue('Netherlands', {timeout:30_000});
  // A list closes when the page scrolls, so bring the form into view before it takes the focus.
  await country.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
  await country.focus();
  const france = page.getByRole('option', {name:'France',exact:true});
  await expect(france).toBeVisible();
  await expect(france.locator('[data-slot=country-flag]')).toHaveAttribute('data-country','FR');
  await france.click();
  await expect(country).toHaveValue('France');
  await expect(preview.locator('[data-slot="address-fields"]')).toHaveAttribute('data-country','FR');
});

test('the range preview shows both dates and switches display formats', async ({page}) => {
  await page.goto('/components/date-range-picker');
  const preview = page.locator('.doc-preview .example-canvas');
  const range = preview.locator('[data-slot="date-range-picker"]');
  await expect(range).toBeVisible();
  await expect(preview.getByRole('spinbutton').filter({visible:true})).toHaveCount(6);
  await preview.getByRole('radio', {name:'Month first',exact:true}).click();
  const display = range.locator('[data-slot="date-segments"]');
  await expect(display).toHaveText(/Oct.*1.*Oct.*31/);
  await preview.getByRole('radio', {name:'Day first',exact:true}).click();
  await expect(display).toHaveText(/1 Oct.*31 Oct/);
});

test('FieldDescription shows accessible help in its primary preview', async ({page}) => {
  await page.goto('/components/field-description');
  const preview=page.locator('.doc-preview');
  await expect(preview.getByText('Shown on the PDF.')).toBeVisible();
  await expect(preview.getByRole('textbox',{name:'Invoice reference'})).toHaveAccessibleDescription('Shown on the PDF.');
});

test('ModelPicker examples keep an inset at desktop and phone widths', async ({page}) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({width,height:800});
    await page.goto('/components/model-picker');
    const example=page.getByRole('region',{name:'Model choices',exact:true});
    await expect(example.locator('[data-slot="model-picker"], button').first()).toBeVisible();
    const canvas=example.locator('.example-canvas');
    for(const side of ['paddingInlineStart','paddingInlineEnd','paddingBlockStart'] as const)
      expect(await canvas.evaluate((el,name)=>parseFloat(getComputedStyle(el)[name]),side),`${side} at ${width}px`).toBeGreaterThanOrEqual(16);
  }
});

test('the date month picker fits a short viewport without clipping', async ({page}) => {
  await page.setViewportSize({width:1024,height:600});
  await page.goto('/components/date-picker');
  const calendar = page.locator('.doc-preview .preview-stage').getByRole('button');
  // The list may use the room under the field, so the field stands at the top, as far as the sticky header lets it.
  await calendar.evaluate(element => window.scrollBy({top:element.getBoundingClientRect().top-120,behavior:'instant'}));
  await calendar.click();
  await page.getByRole('button', {name:/Choose month/}).click();
  const monthGrid = page.locator('[data-slot="calendar-months"]');
  await expect(monthGrid).toBeVisible();
  await expect(monthGrid.getByRole('button',{name:'Dec',exact:true})).toBeInViewport({ratio:1});
  expect(await monthGrid.evaluate(el=>{
    const popover=el.closest('[data-rac][data-placement]');
    return popover ? popover.scrollHeight-popover.clientHeight : Infinity;
  })).toBeLessThanOrEqual(1);
});

test('the editable title stays centered when editing', async ({page}) => {
  await page.goto('/components/editable-title');
  const preview = page.getByRole('region', {name:'Click to edit',exact:true});
  await preview.getByRole('button',{name:'Show live preview'}).click({timeout:30_000});
  await preview.getByRole('button',{name:'Edit Willow rollout'}).click();
  const field = preview.getByRole('textbox');
  await expect(field).toHaveCSS('text-align','center');
  await field.fill('Draft that should cancel');
  await field.press('Escape');
  const title = preview.getByRole('button',{name:'Edit Willow rollout'});
  await expect(title).toBeFocused();
  await title.press('Enter');
  await field.fill('Client rollout');
  await field.press('Enter');
  const updated = preview.getByRole('button',{name:'Edit Client rollout'});
  await expect(updated).toHaveCSS('text-align','center');
  await expect(updated).toBeFocused();
});

test('editor previews are usable and read-only references open contextual popovers', async ({page}) => {
  await page.goto('/components/editor');
  const editor = page.getByRole('region',{name:'Delivery brief',exact:true}).getByRole('textbox',{name:'Delivery brief'});
  // The editor bundle loads after the page; this waits for it, and does not measure speed.
  await expect(editor).toBeVisible({timeout:30_000});
  const task = editor.getByRole('checkbox',{name:/Review page structure/});
  await expect(task).toBeChecked();
  await expect(task.locator('xpath=ancestor::*[@data-slot="checkbox"]')).toHaveAttribute('data-state','checked');
  await task.locator('xpath=ancestor::label').click();
  await expect(task).not.toBeChecked();
  await expect(task.locator('xpath=ancestor::li[1]')).toHaveAttribute('data-checked','false');
  await task.focus();
  await task.press('Space');
  await expect(task).toBeChecked();
  await page.goto('/components/editor-composer');
  await page.locator('.doc-preview').getByRole('textbox',{name:'Project comment'}).fill('Approve the brief');
  await page.locator('.doc-preview').getByRole('button',{name:'Send'}).click();
  await expect(page.locator('.doc-preview').getByRole('status')).toContainText('Approve the brief');
  await page.goto('/components/editor-read-only');
  const readonly = page.locator('.doc-preview [data-slot="editor-read-only"]');
  const person = readonly.getByRole('button',{name:/Ana Torres/});
  await expect(person).toHaveCSS('font-size',await readonly.evaluate(el=>getComputedStyle(el).fontSize));
  await person.click();
  await expect(page.getByRole('dialog',{name:'Ana Torres'})).toContainText('Design lead');
  await page.keyboard.press('Escape');
  await readonly.getByRole('button',{name:'Delivery spec'}).click();
  await expect(page.getByRole('dialog',{name:'Delivery spec'})).toContainText('Website launch');
});

test('shows a real checkbox group and shows a part inside its parent', async ({page}) => {
  await page.goto('/components/checkbox-group');
  const group = page.locator('.doc-preview').getByRole('group', {name:'Notify me by'});
  await group.getByText('Slack', {exact:true}).click();
  await expect(page.locator('.doc-preview').getByText('Selected channels: email, slack')).toBeVisible();
  await page.goto('/components/sheet-title');
  const crumbs = page.getByRole('navigation', {name:'Breadcrumbs'});
  await expect(crumbs.getByRole('link', {name:'Sheet',exact:true})).toHaveAttribute('href','/components/sheet');
  await page.locator('.doc-preview .preview-stage').getByRole('button').first().click();
  await expect(page.getByRole('dialog').getByRole('heading').first()).toBeVisible();
});

test('the AI prompt and the code under the stage copy the same complete range example', async ({page,context}) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/components/date-range-picker');
  await expect(page.locator('.doc-preview .example-canvas [data-slot="date-range-picker"]')).toBeVisible();
  const stage = page.locator('.doc-preview');
  const source = (await stage.locator('pre').innerText()).trim();
  expect(source).toContain('export default function RangeFormats');
  await expectCopied(page, () => stage.getByRole('button', {name:'Copy code'}).click(), text => expect(text).toBe(source));
  await expectCopied(page, async () => {
    await page.getByRole('button', {name:'Use with AI'}).click();
    await page.getByRole('menuitem',{name:/Copy prompt for your AI agent/}).click();
    await expect(page.getByText('Prompt copied. Paste it into your AI agent.').first()).toBeVisible();
  }, prompt => {
    expect(prompt).toContain(source);
    expect(prompt).toContain('development preview');
    expect(prompt).not.toMatch(/@revido(?:-llc)?\/kit@/);
  });
});
