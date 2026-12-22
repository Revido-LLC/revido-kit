import {test, expect, type Page} from '@playwright/test';

/** Hold the builder in its connecting state: without a builder at all, the page switches to its "unavailable" content. */
async function keepBuilderConnecting(page: Page) {
  for (const path of ['**/api/health', '**/api/studio-manifest']) await page.route(path, () => undefined);
}

test('the workspace renders the example before hydration', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', {name: 'Make it look like you.'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Website refresh', level: 3})).toBeVisible();
  await expect(page.getByRole('grid', {name: 'Project tasks'})).toBeVisible();
  await context.close();
});

test('edits a task in a Kit Sheet and filters the Tasks view', async ({page}) => {
  await page.goto('/');
  const grid = page.getByRole('grid', {name: 'Project tasks'});
  const task = grid.getByRole('row', {name: 'Build the homepage sections', exact: true});
  await expect(task).toHaveCSS('cursor', 'pointer');
  await task.getByRole('rowheader').click();
  const drawer = page.getByRole('dialog', {name: 'Edit task'});
  await expect(drawer.getByRole('textbox', {name: 'Task name'})).toHaveValue('Build the homepage sections');
  await drawer.getByRole('textbox', {name: 'Task name'}).fill('Build the new homepage');
  await drawer.getByRole('button', {name: /Status/}).click();
  await page.getByRole('option', {name: 'Done', exact: true}).click();
  await drawer.getByRole('button', {name: 'Save changes'}).click();
  await expect(drawer).toBeHidden();
  await expect(grid.getByRole('row', {name: /Build the new homepage/})).toContainText('Done');
  await expect(page.getByText('2 / 6')).toBeVisible();

  const sidebar = page.getByRole('complementary', {name: 'Project workspace'});
  await sidebar.getByRole('button', {name: 'Tasks', exact: true}).click();
  await page.getByRole('searchbox', {name: 'Search project tasks'}).fill('Morgan Kim');
  await expect(grid.getByRole('rowheader')).toHaveCount(2);
});

test('prompt presets stay local', async ({page}) => {
  let composeRequests = 0;
  page.on('request', request => {if (request.url().includes('/api/compose')) composeRequests++;});
  await keepBuilderConnecting(page);
  await page.goto('/');
  await page.getByRole('link',{name:'Start building'}).click();
  await expect(page).toHaveURL(/#builder$/);
  await expect(page.getByLabel('What page do you want to build?')).toBeInViewport();
  await page.getByRole('button', {name: 'Add a details drawer', exact: true}).click();
  await expect(page.getByLabel('What page do you want to build?')).toHaveValue(/project details drawer/);
  expect(composeRequests).toBe(0);
});

test('home Kit preview fits the mobile viewport', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.getByRole('link', {name:'Build with this style'}).click();
  const draft = page.getByRole('textbox', {name:'What page do you want to build?'});
  await draft.fill('A launch checklist');
  const views = page.getByRole('radiogroup', {name:'Workspace view'});
  await views.getByRole('radio', {name:'Preview'}).click();
  await expect(page.getByRole('grid',{name:'Project tasks'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.getByRole('button', {name: 'Open project navigation'}).click();
  const navigation = page.getByRole('dialog', {name: 'Project workspace'});
  await navigation.getByRole('button', {name: 'Tasks', exact: true}).click();
  await expect(navigation).toBeHidden();
  await expect(page.getByRole('searchbox', {name: 'Search project tasks'})).toBeVisible();
  await views.getByRole('radio', {name:'Chat'}).click();
  await expect(draft).toHaveValue('A launch checklist');
});

test('the Kit preview follows light and dark themes', async ({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  const preview=page.getByRole('region', {name: 'Website refresh project'});
  const light=await preview.evaluate(element=>getComputedStyle(element).backgroundColor);
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  const dark=await preview.evaluate(element=>getComputedStyle(element).backgroundColor);
  expect(dark).not.toEqual(light);
});

test('Kit table keeps its semantic surface and readable headers in both themes', async ({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  for (const theme of ['light','dark'] as const) {
    if (theme === 'dark') await page.getByRole('button',{name:'Toggle theme'}).click();
    await expect.poll(async ()=>{
      const colors=await page.getByRole('grid',{name:'Project tasks'}).evaluate(table=>{
        const header=table.querySelector('thead');
        const label=header?.querySelector('button');
        if (!header || !label) throw new Error('Missing table header');
        const preview=table.closest('[data-brand-preview]');
        if (!preview) throw new Error('Missing themed preview');
        const root=getComputedStyle(preview).getPropertyValue('--muted').trim();
        const inherited=getComputedStyle(table).getPropertyValue('--muted').trim();
        const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
        const context=canvas.getContext('2d');if(!context)throw new Error('Canvas unavailable');
        const rgb=(color:string)=>{context.clearRect(0,0,1,1);context.fillStyle=color;context.fillRect(0,0,1,1);return [...context.getImageData(0,0,1,1).data].slice(0,3)};
        const luminance=(value:number[])=>value.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i]!,0);
        const a=luminance(rgb(getComputedStyle(header).backgroundColor));
        const b=luminance(rgb(getComputedStyle(label).color));
        return {root,inherited,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
      });
      return colors.inherited === colors.root ? colors.contrast : 0;
    }).toBeGreaterThanOrEqual(4.5);
  }
});

test('the Kit composer wraps the prompt and Send and keeps a phone-sized target in RTL', async ({page})=>{
  await page.setViewportSize({width:438,height:614});
  await keepBuilderConnecting(page);
  await page.goto('/');
  await page.evaluate(()=>{document.documentElement.dir='rtl';});
  await page.getByRole('link',{name:'Build with this style'}).click();
  const prompt=page.getByLabel('What page do you want to build?');
  await expect(prompt).toBeVisible();
  await expect(prompt).toHaveAttribute('data-slot','textarea');
  const shell=page.locator('[data-slot="chat-composer-shell"]');
  const button=shell.getByRole('button',{name:'Send'});
  await expect(shell.getByLabel('What page do you want to build?')).toHaveAccessibleDescription('3 AI requests per session each UTC day.');
  await expect(button).toBeDisabled();
  await expect(button).toBeInViewport({ratio:1});
  const resting=await shell.evaluate(element=>getComputedStyle(element).boxShadow);
  await prompt.focus();
  await expect(shell).not.toHaveCSS('box-shadow',resting);
  await expect(prompt).toHaveCSS('box-shadow','none');
  const [sendBox, promptBox]=await Promise.all([button.boundingBox(),prompt.boundingBox()]);
  expect(sendBox?.height).toBeGreaterThanOrEqual(44);
  expect(sendBox?.x).toBeLessThan(promptBox?.x ?? 0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('brand presets and prompts apply locally and carry through to the builder', async ({page}) => {
  await page.emulateMedia({colorScheme:'light'});
  let composeRequests = 0;
  page.on('request', request => {if (request.url().includes('/api/compose')) composeRequests++;});
  await page.goto('/');
  const preview = page.locator('[data-brand-preview]');
  const accent = () => preview.evaluate(element => getComputedStyle(element).getPropertyValue('--primary'));
  const original = await accent();
  const grove = page.getByRole('button', {name:'Grove',exact:true});
  await grove.click();
  await expect(grove).toHaveAttribute('aria-pressed','true');
  const selected = await accent();
  expect(selected).not.toBe(original);
  await page.getByRole('textbox', {name:'Describe a style'}).fill('Use #AB3B40, sharp corners, and a dark interface');
  await page.getByRole('button', {name:'Apply description'}).click();
  await expect(page.getByText('Style updated.', {exact:false})).toBeVisible();
  await expect(preview).toHaveAttribute('data-brand-preview','dark');
  expect(await accent()).not.toBe(selected);
  await page.getByRole('link', {name:'Build with this style'}).click();
  await expect(page).toHaveURL(/#builder$/);
  await expect(page.getByRole('textbox', {name:'What page do you want to build?'})).toBeInViewport();
  await page.reload();
  await expect(preview).toHaveAttribute('data-brand-preview','dark');
  await expect(page.getByText('#AB3B40')).toHaveCount(1);
  expect(composeRequests).toBe(0);
});

test('the workspace uses the Kit sidebar, page bar, and page content', async ({page}) => {
  await page.goto('/');
  const workspace = page.getByRole('region', {name: 'Website refresh project'});
  await expect(workspace.locator('[data-slot="sidebar"]')).toBeVisible();
  await expect(workspace.locator('[data-slot="page-bar"]')).toBeVisible();
  await expect(workspace.locator('[data-slot="page-content"]')).toBeVisible();
  await expect(workspace.getByRole('button', {name: 'Overview'})).toHaveAttribute('data-active', 'true');
});

test('the style input focuses the complete surface on a phone', async ({page})=>{
  await page.setViewportSize({width:438,height:614});
  await page.goto('/');
  const input = page.getByRole('textbox',{name:'Describe a style'});
  const field = input.locator('..');
  const resting = await field.evaluate(element=>getComputedStyle(element).boxShadow);
  await input.focus();
  await expect(field).not.toHaveCSS('box-shadow',resting);
  await expect(input).toHaveCSS('box-shadow','none');
  await page.getByRole('button',{name:'Grove',exact:true}).focus();
  await expect(field).toHaveCSS('box-shadow',resting);
});

test('the sections below the builder link to examples and the public starter', async ({page})=>{
  await page.setViewportSize({width:438,height:614});
  let requests=0;
  await page.route('**/api/compose',route=>{requests++;return route.abort();});
  await page.goto('/');
  const examples=page.getByRole('region',{name:'Start with a working page.'});
  const getStarted=page.getByRole('region',{name:'Get started with Kit.'});
  await expect(examples.getByRole('heading',{level:3})).toHaveCount(3);
  await expect(examples.getByRole('link',{name:'Browse all examples'})).toHaveAttribute('href','/examples');
  await expect(getStarted.getByRole('link',{name:'Open the builder'})).toHaveAttribute('href','#builder');
  await expect(getStarted.getByRole('link',{name:'Set up Kit'})).toHaveAttribute('href','/docs');
  await expect(getStarted.getByRole('link',{name:'Get the Next.js starter'})).toHaveAttribute('href','https://github.com/Revido-LLC/revido-kit-starter-public');
  await expect(getStarted.getByRole('link',{name:'Open the agent guide'})).toHaveAttribute('href','/docs#coding-agents');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await examples.getByRole('button',{name:'Start with Client overview'}).click();
  await expect(page).toHaveURL(/\/build$/);
  await expect(page.getByRole('heading',{name:'Page builder'})).toBeVisible();
  expect(requests).toBe(0);
});

test('RevOS leads the homepage with the starter and a copyable agent prompt', async ({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  const hero=page.getByRole('region',{name:'Build a real React workflow.'});
  await expect(hero.getByRole('heading',{level:1})).toBeInViewport();
  await expect(hero.getByRole('grid',{name:'RevOS sample projects'})).toBeInViewport();
  await expect(hero.getByRole('link',{name:'Get the Next.js starter'})).toHaveAttribute('href','https://github.com/Revido-LLC/revido-kit-starter-public');
  await expect(hero.getByRole('link',{name:'Read the quickstart'})).toHaveAttribute('href','/docs');
  const copy=hero.getByRole('button',{name:'Copy RevOS agent prompt'});
  await expect(copy).toBeInViewport();
  await copy.click();
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toContain('Run pnpm check');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toContain('DataTable and Sheet');
});

test('a RevOS project opens on a phone and saves back to the live table', async ({page})=>{
  await page.setViewportSize({width:438,height:614});
  await page.goto('/');
  const hero=page.getByRole('region',{name:'Build a real React workflow.'});
  const grid=hero.getByRole('grid',{name:'RevOS sample projects'});
  await expect(hero.getByText('Sample data')).toBeInViewport();
  await expect(grid.getByRole('rowheader')).toHaveCount(3);
  const row=grid.getByRole('rowheader',{name:'Client onboarding'});
  const drawer=page.getByRole('dialog',{name:'Edit project'});
  await expect(async()=>{
    await row.click();
    await expect(drawer.getByRole('textbox',{name:'Next step'})).toHaveValue('Confirm the kickoff agenda and assign the first milestone.',{timeout:1500});
  }).toPass({timeout:10000});
  await drawer.getByRole('textbox',{name:'Project name'}).fill('Discard this change');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(row).toBeVisible();
  await expect(row).toBeFocused();
  await row.press('Enter');
  await drawer.getByRole('textbox',{name:'Project name'}).fill('Client kickoff');
  await drawer.getByRole('button',{name:/Status/}).click();
  await page.getByRole('option',{name:'Ready'}).click();
  await drawer.getByRole('button',{name:'Save changes'}).click();
  await expect(drawer).toBeHidden();
  await expect(grid.getByRole('row',{name:'Client kickoff'}).getByRole('gridcell',{name:'Ready'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('the setup button icon tracks the action label in both themes', async ({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  const action=page.getByRole('link',{name:'Set up Kit',exact:true});
  for (const theme of ['light','dark'] as const) {
    if (theme === 'dark') await page.getByRole('button',{name:'Toggle theme'}).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    const labelColor=await action.evaluate(element=>getComputedStyle(element).color);
    await expect(action.locator('[data-slot="icon"]')).toHaveCSS('stroke',labelColor);
  }
  await page.getByRole('link',{name:'Open the agent guide'}).click();
  await expect(page).toHaveURL(/\/docs#coding-agents$/);
  await expect(page.getByRole('heading',{name:'Use the Kit with AI agents'})).toBeInViewport();
});
