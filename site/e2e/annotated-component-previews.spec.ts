import {expect, test} from '@playwright/test';
import { expectCopied } from './clipboard';

test('the address preview uses the edge country and opens flagged choices on focus', async ({page}) => {
  await page.route('**/api/country', route => route.fulfill({json:{country:'NL'}}));
  await page.goto('/components/address-fields');
  const preview = page.locator('.doc-preview');
  const country = preview.getByRole('combobox', {name:'Country'});
  await expect(country).toHaveValue('Netherlands');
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
  const preview = page.locator('.doc-preview');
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

test('ModelPicker live examples have container insets at desktop and phone widths', async ({page}) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({width,height:800});
    await page.goto('/components/model-picker');
    const examples=page.locator('.doc-preview [data-slot="live-examples"]');
    await expect(examples.getByRole('heading',{name:'Live examples'})).toBeVisible();
    expect(await examples.evaluate(el=>parseFloat(getComputedStyle(el).paddingInlineStart))).toBeGreaterThanOrEqual(16);
    expect(await examples.evaluate(el=>parseFloat(getComputedStyle(el).paddingBlockEnd))).toBeGreaterThanOrEqual(16);
  }
});

test('the date month picker fits a short viewport without clipping', async ({page}) => {
  await page.setViewportSize({width:1024,height:600});
  await page.goto('/components/date-picker');
  await page.locator('.doc-preview').getByRole('button').click();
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
  const preview = page.locator('.doc-preview');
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
  const editor = page.locator('.doc-preview').getByRole('textbox',{name:'Delivery brief'});
  // The editor bundle loads after the page; this waits for it, and does not measure speed.
  await expect(editor).toBeVisible({timeout:15_000});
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

test('shows a real checkbox group and labels child pages without a dedicated preview', async ({page}) => {
  await page.goto('/components/checkbox-group');
  const group = page.locator('.doc-preview').getByRole('group', {name:'Notify me by'});
  await group.getByText('Slack', {exact:true}).click();
  await expect(page.locator('.doc-preview').getByText('Selected channels: email, slack')).toBeVisible();
  await page.goto('/components/sheet-title');
  await expect(page.getByRole('paragraph').filter({hasText:'for the complete composition.'}).getByRole('link', {name:'Sheet'})).toHaveAttribute('href','/components/sheet');
  await expect(page.locator('.doc-preview')).toHaveCount(0);
});

test('AI prompt and code tab copy the same complete range example', async ({page,context}) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/components/date-range-picker');
  await expect(page.locator('.doc-preview [data-slot="date-range-picker"]')).toBeVisible();
  await page.getByRole('tab', {name:'Code'}).click();
  const source = (await page.locator('[data-example-block] pre').innerText()).trim();
  expect(source).toContain('export default function RangeFormats');
  await expectCopied(page, () => page.getByRole('button', {name:'Copy runnable example'}).click(), text => expect(text).toBe(source));
  await expectCopied(page, async () => {
    await page.getByRole('button', {name:'Use with AI'}).click();
    await page.getByRole('menuitem',{name:/Copy prompt for your AI agent/}).click();
    await expect(page.getByText('Prompt copied. Paste it into your AI agent.').first()).toBeVisible();
  }, prompt => {
    expect(prompt).toContain(source);
    expect(prompt).toContain('development preview');
    expect(prompt).not.toMatch(/npm install --save-exact @revido(?:-llc)?\/kit@/);
  });
});
