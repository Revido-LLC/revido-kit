import {expect,test,type Page} from '@playwright/test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pressArea} from './press-area';

const kit = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {version: string};

/** A builder that can generate pages. The public site has none, but the chat for it ships with this page. */
async function connectBuilder(page: Page) {
  const code = `customElements.define('revido-studio', class extends HTMLElement {
    async mount() {
      const preview = this;
      let prompt = '', selectedVersionId = null, phase = 'idle';
      return { setMode(){}, setPrompt(value){prompt=value}, snapshot(){return {prompt,selectedVersionId,phase}},
        reset(seed) {
          selectedVersionId = seed ?? null;
          phase = 'idle';
          preview.textContent = seed === 'projects' ? 'Website launch' : seed === 'billing' ? 'Billing overview' : '';
        },
        async submit() {
          const request = prompt;
          const previous = selectedVersionId;
          phase = 'composing';
          const response = await fetch('/api/compose', {method:'POST',body:JSON.stringify({request,previous})});
          if (!response.ok) {
            phase = 'failed';
            throw new Error('Check the request and try again.');
          }
          const result = await response.json();
          phase = 'complete';
          selectedVersionId = result.version;
          preview.textContent = result.title;
        },
        destroy(){}
      };
    }
  });`;
  const buildId = 'c'.repeat(40);
  await page.route('**/api/studio-manifest', route => route.fulfill({json: {
    apiVersion: 1,
    kitVersion: kit.version,
    catalogHash: 'a'.repeat(64),
    studioBuildId: buildId,
    modulePath: `/studio-assets/releases/${buildId}/entry.js`,
    integrity: 'sha256-' + createHash('sha256').update(code).digest('base64'),
    seedIds: ['projects', 'billing'],
    componentSlugs: ['badge'],
  }}));
  await page.route('**/api/health', route => route.fulfill({json: {generationEnabled: true}}));
  await page.route('**/studio-assets/releases/**', route => route.fulfill({contentType: 'application/javascript', body: code}));
}

test('the idea field is labelled, keeps its draft, and works while the builder cannot be reached',async({page})=>{
  await page.route('**/api/health',route=>route.fulfill({status:503,body:''}));
  await page.route('**/api/studio-manifest',route=>route.fulfill({status:503,body:''}));
  await page.goto('/build');
  const idea=page.getByRole('textbox',{name:'What page do you want to build?'});
  await idea.fill('A client directory');
  await expect(page.getByRole('region',{name:'What your agent gets'})).toContainText('A client directory');
  await expect(page.getByRole('button',{name:'Copy the prompt'})).toBeEnabled();
  await page.reload();
  await expect(idea).toHaveValue('A client directory');
});

test('ideas fill the field and the sample page works on a phone',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.route('**/api/health',route=>route.fulfill({status:503,body:''}));
  await page.route('**/api/studio-manifest',route=>route.fulfill({status:503,body:''}));
  await page.goto('/build');
  await page.getByRole('group',{name:'Ideas'}).getByRole('button',{name:'Client portal'}).click();
  const idea=page.getByRole('textbox',{name:'What page do you want to build?'});
  await expect(idea).toHaveValue(/client portal/i);
  await expect(idea).toBeFocused();
  const sample=page.getByRole('region',{name:'Page preview'});
  await sample.getByText('Build the homepage sections').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(idea).toHaveValue(/client portal/i);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('edits the starter in place, preserves it on failure, and opens a fresh example', async ({page}) => {
  const requests: {request: string; previous: string | null}[] = [];
  await connectBuilder(page);
  await page.route('**/api/compose', route => {
    requests.push(route.request().postDataJSON());
    if (requests.length === 3) return route.fulfill({status: 400});
    const title = requests.length === 1 ? 'Launch board' : 'Launch tracking';
    return route.fulfill({json: {title, version: String(requests.length)}});
  });

  await page.goto('/build');
  const input = page.getByRole('textbox', {name: 'What page do you want to build?'});
  const log = page.getByRole('log', {name: 'Builder conversation'});
  const preview = page.getByRole('region', {name: 'Page preview'});
  const button = page.getByRole('button', {name: 'Send'});
  const request = 'Create a launch board';
  const edit = 'Rename it to Launch tracking';
  const fail = 'Make another change';

  await expect(preview.getByText('Website launch', {exact: true})).toBeVisible();
  await input.fill(request);
  await input.press('Shift+Enter');
  await expect(input).toHaveValue(request+'\n');
  expect(requests).toHaveLength(0);
  await button.click();
  await expect(log.getByText('I updated the preview.', {exact: false})).toBeVisible();
  await expect(page).toHaveURL(/\/build$/);
  await expect(preview.getByText('Launch board', {exact: true})).toBeVisible();
  await expect(input).toHaveValue('');

  await input.fill(edit);
  await input.press('Enter');
  await expect(log.getByText('I updated the preview.', {exact: false})).toHaveCount(2);
  await expect(preview.getByText('Launch tracking', {exact: true})).toBeVisible();

  await input.fill(fail);
  await button.click();
  await expect(log.getByText('Your previous preview is still available.', {exact: false})).toBeVisible();
  await expect(log.getByText(request, {exact: true})).toBeAttached();
  await expect(log.getByText(edit, {exact: true})).toBeAttached();
  await expect(preview.getByText('Launch tracking', {exact: true})).toBeVisible();
  expect(requests).toEqual([
    {request, previous: 'projects'},
    {request: edit, previous: '1'},
    {request: fail, previous: '2'},
  ]);
  await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link', {name: 'Examples'}).click();
  await page.getByRole('button', {name: 'Start with Billing overview'}).click();
  await expect(page).toHaveURL(/\/build$/);
  await expect(preview.getByText('Billing overview', {exact: true})).toBeVisible();
  await expect(preview.getByText('Launch tracking', {exact: true})).toHaveCount(0);
  await expect(log.getByText(edit, {exact: true})).toHaveCount(0);
  await expect(input).toHaveValue('');
});

test.describe('the chat, when the builder can generate pages', () => {
  const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  test('a phone shows the chat or the preview, and keeps the draft', async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await connectBuilder(page);
    await page.goto('/build');
    const chat = page.getByRole('region',{name:'Builder chat'});
    const preview = page.getByRole('region',{name:'Page preview'});
    const views = page.getByRole('radiogroup',{name:'Workspace view'});
    await expect(chat).toBeVisible();
    await expect(preview).toBeHidden();
    await chat.getByRole('button',{name:'Add a details drawer',exact:true}).click();
    const draft = page.getByRole('textbox',{name:'What page do you want to build?'});
    await expect(draft).toHaveValue(/project details drawer/);
    await expect(draft).toBeFocused();
    await views.getByText('Preview',{exact:true}).click();
    await expect(views.getByRole('radio',{name:'Preview'})).toBeChecked();
    await expect(preview.getByText('Website launch',{exact:true})).toBeVisible();
    await expect(chat).toBeHidden();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await views.getByText('Chat',{exact:true}).click();
    await expect(draft).toHaveValue(/project details drawer/);
    await expect(preview).toBeHidden();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
  });

  test('the composer holds the prompt and a phone-sized Send, also right to left', async ({browser}) => {
    const context = await browser.newContext({viewport:{width:438,height:614},hasTouch:true,isMobile:true});
    const page = await context.newPage();
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded',() => {document.documentElement.dir = 'rtl';}));
    await connectBuilder(page);
    await page.goto('/build');
    const shell = page.locator('[data-slot="chat-composer-shell"]');
    const prompt = shell.getByRole('textbox',{name:'What page do you want to build?'});
    const send = shell.getByRole('button',{name:'Send'});
    await expect(prompt).toHaveAccessibleDescription('3 AI requests per session each UTC day.');
    await expect(send).toBeDisabled();
    await expect(send).toBeInViewport({ratio:1});
    const resting = await shell.evaluate(element => getComputedStyle(element).boxShadow);
    await prompt.focus();
    await expect(shell).not.toHaveCSS('box-shadow',resting);
    await expect(prompt).toHaveCSS('box-shadow','none');
    const [button,field] = [(await send.boundingBox())!,(await prompt.boundingBox())!];
    expect(button.x).toBeLessThan(field.x);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await prompt.fill('A client directory');
    await expect(send).toBeEnabled();
    const area = await pressArea(send);
    expect(area.width).toBeGreaterThanOrEqual(44);
    expect(area.height).toBeGreaterThanOrEqual(44);
    await context.close();
  });
});
