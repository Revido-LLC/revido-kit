import {expect,test} from '@playwright/test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const kit = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {version: string};

test('composer uses a labelled field, keeps its draft, and explains unavailable generation',async({page})=>{
  await page.route('**/api/health',route=>route.fulfill({status:503,body:''}));
  await page.route('**/api/studio-manifest',route=>route.fulfill({status:503,body:''}));
  await page.goto('/build');
  const prompt=page.getByRole('textbox',{name:'What page do you want to build?'});
  await prompt.fill('A client directory');
  await expect(page.getByRole('button',{name:'Send'})).toBeDisabled();
  await expect(page.getByText('Page generation is being connected.')).toBeVisible();
  await page.reload();
  await expect(prompt).toHaveValue('A client directory');
});

test('workspace examples populate the prompt and stay usable on mobile',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.route('**/api/health',route=>route.fulfill({status:503,body:''}));
  await page.route('**/api/studio-manifest',route=>route.fulfill({status:503,body:''}));
  await page.goto('/build');
  await page.getByRole('button',{name:/Client portal/}).click();
  await expect(page.getByRole('textbox',{name:'What page do you want to build?'})).toHaveValue(/client portal/i);
  await expect(page.getByRole('region',{name:'Page preview'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('sends follow-up edits to the same preview and keeps it when an edit fails', async ({page}) => {
  const code = `customElements.define('revido-studio', class extends HTMLElement {
    async mount() {
      const preview = this;
      let prompt = '', selectedVersionId = null, phase = 'idle';
      return { setMode(){}, setPrompt(value){prompt=value}, snapshot(){return {prompt,selectedVersionId,phase}},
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
  const requests: {request: string; previous: string | null}[] = [];
  await page.route('**/api/studio-manifest', route => route.fulfill({json: {
    apiVersion: 1,
    kitVersion: kit.version,
    catalogHash: 'a'.repeat(64),
    studioBuildId: buildId,
    modulePath: `/studio-assets/releases/${buildId}/entry.js`,
    integrity: 'sha256-' + createHash('sha256').update(code).digest('base64'),
    seedIds: ['projects'],
    componentSlugs: ['badge'],
  }}));
  await page.route('**/api/health', route => route.fulfill({json: {generationEnabled: true}}));
  await page.route('**/studio-assets/releases/**', route => route.fulfill({contentType: 'application/javascript', body: code}));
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

  await input.fill(request);
  await button.click();
  await expect(log.getByText('Your page is ready.', {exact: false})).toBeVisible();
  await expect(preview.getByText('Launch board', {exact: true})).toBeVisible();
  await expect(input).toHaveValue('');

  await input.fill(edit);
  await input.press('Enter');
  await expect(log.getByText('I updated the preview.', {exact: false})).toBeVisible();
  await expect(preview.getByText('Launch tracking', {exact: true})).toBeVisible();

  await input.fill(fail);
  await button.click();
  await expect(log.getByText('Your previous preview is still available.', {exact: false})).toBeVisible();
  await expect(log.getByText(request, {exact: true})).toBeAttached();
  await expect(log.getByText(edit, {exact: true})).toBeAttached();
  await expect(preview.getByText('Launch tracking', {exact: true})).toBeVisible();
  expect(requests).toEqual([
    {request, previous: null},
    {request: edit, previous: '1'},
    {request: fail, previous: '2'},
  ]);
});
