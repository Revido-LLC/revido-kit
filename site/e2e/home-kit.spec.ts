import {test, expect} from '@playwright/test';

test('the workspace renders the example before hydration', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', {name: 'Build a React page by chatting'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Website refresh', level: 1})).toBeVisible();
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
  await page.goto('/');
  await page.getByRole('button',{name:'Start building'}).click();
  await expect(page.getByLabel('What page do you want to build?')).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('button', {name: 'Add a details drawer', exact: true}).click();
  await expect(page.getByLabel('What page do you want to build?')).toHaveValue(/project details drawer/);
  expect(composeRequests).toBe(0);
});

test('home Kit preview fits the mobile viewport', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.getByRole('grid',{name:'Project tasks'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.getByRole('button', {name: 'Open project navigation'}).click();
  const navigation = page.getByRole('dialog', {name: 'Project workspace'});
  await navigation.getByRole('button', {name: 'Tasks', exact: true}).click();
  await expect(navigation).toBeHidden();
  await expect(page.getByRole('searchbox', {name: 'Search project tasks'})).toBeVisible();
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
    const colors=await page.getByRole('grid',{name:'Project tasks'}).evaluate(table=>{
      const header=table.querySelector('thead');
      const label=header?.querySelector('button');
      if (!header || !label) throw new Error('Missing table header');
      const root=getComputedStyle(document.documentElement).getPropertyValue('--muted').trim();
      const inherited=getComputedStyle(table).getPropertyValue('--muted').trim();
      const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
      const context=canvas.getContext('2d');if(!context)throw new Error('Canvas unavailable');
      const rgb=(color:string)=>{context.clearRect(0,0,1,1);context.fillStyle=color;context.fillRect(0,0,1,1);return [...context.getImageData(0,0,1,1).data].slice(0,3)};
      const luminance=(value:number[])=>value.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i]!,0);
      const a=luminance(rgb(getComputedStyle(header).backgroundColor));
      const b=luminance(rgb(getComputedStyle(label).color));
      return {root,inherited,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
    });
    expect(colors.inherited).toBe(colors.root);
    expect(colors.contrast).toBeGreaterThanOrEqual(4.5);
  }
});

test('composer controls retain Kit form and action styling', async ({page})=>{
  await page.goto('/');
  const prompt=page.getByLabel('What page do you want to build?');
  await expect(prompt).toBeVisible();
  await expect(prompt).toHaveAttribute('data-slot','textarea');
  await expect(page.getByRole('button',{name:'Brand guide'})).toBeVisible();
  const button=page.getByRole('button',{name:'Send'});
  await expect(button).toHaveCSS('border-radius','9999px');
  await expect(button).toBeDisabled();
});

test('the workspace uses the Kit sidebar, page bar, and page content', async ({page}) => {
  await page.goto('/');
  const workspace = page.getByRole('region', {name: 'Website refresh project'});
  await expect(workspace.locator('[data-slot="sidebar"]')).toBeVisible();
  await expect(workspace.locator('[data-slot="page-bar"]')).toBeVisible();
  await expect(workspace.locator('[data-slot="page-content"]')).toBeVisible();
  await expect(workspace.getByRole('button', {name: 'Overview'})).toHaveAttribute('data-active', 'true');
});
